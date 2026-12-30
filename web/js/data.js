// Dati del gioco: antefatto, luoghi, oggetti, ricette.
import { CASSETTE, PILE, PILE_ORE } from './stereo.js';

export const LORE = [
  { scene: 'missili', date: '3 novembre 2026', text: 'Dopo mesi di escalation, una potenza regionale lancia la prima ondata di missili ipersonici contro un piccolo Stato alleato dell\'Occidente. Le difese antimissile intercettano meno della metà dei vettori. Le sue città sulla costa bruciano per giorni.' },
  { scene: 'isolato', date: '19 novembre 2026', text: 'Oltreoceano il parlamento blocca ogni ulteriore aiuto militare, dopo una sentenza internazionale che accusa quello Stato di gravi crimini contro i civili. Le capitali europee seguono. Per la prima volta nella sua storia, combatte da solo.' },
  { scene: 'sansone', date: '18 dicembre 2026', text: 'Una terza ondata colpisce i centri di comando. Nelle trasmissioni cifrate intercettate ricorre una parola che nessuno avrebbe voluto sentire: Sansone. "Che io muoia insieme ai Filistei."' },
  { scene: 'lancio', date: '19 dicembre 2026, 16:01', text: 'Dai sottomarini e dalle basi nel deserto partono decine di testate. Non solo verso i nemici vicini: anche verso l\'Europa che lo ha abbandonato. Qui da noi, le venti città più grandi del paese e tutte le basi alleate, a cominciare da quelle dove erano custodite le bombe nucleari. Testate da 100 chilotoni, fatte esplodere in quota per distruggere il più possibile. Con loro, alcuni ordigni speciali che esplodono ancora più in alto: non per distruggere, ma per accecare.' },
  { scene: 'blackout', date: '19 dicembre 2026, 16:04', text: 'In pochi minuti la rete cellulare va in tilt. Le chiamate non partono, internet non carica, i messaggi restano con l\'orologino accanto. Nessuno riesce a parlare con nessuno. Sullo schermo arriva solo, a ripetizione, l\'allarme pubblico: coprifuoco immediato, restate in casa, lontano dalle finestre.' },
  { scene: 'guerra', date: '19 dicembre 2026, 16:08', text: 'I sistemi automatici delle altre potenze nucleari leggono l\'attacco come l\'inizio della guerra totale. Le risposte si incrociano sopra gli oceani, mentre i primi missili sono ancora in volo. Nessuno saprà mai chi ha dato l\'ultimo ordine.' },
  { scene: 'flash', date: '19 dicembre 2026, 16:12', text: 'Stai tornando dal lavoro sulla provinciale, a pochi minuti da casa. La radio parla di "notizie non confermate". Poi, verso sud, il cielo diventa bianco. Nello stesso istante il motore muore, il cruscotto si spegne, la radio tace. Il telefono, sul sedile, diventa nero. Il boato arriva dopo, e frantuma il parabrezza.' },
  { scene: 'coprifuoco', date: '19 dicembre 2026, 16:14', text: 'Il telefono non si riaccende. Nessuna auto riparte: sono tutte ferme in mezzo alla strada, le portiere aperte, i semafori spenti. L\'impulso elettromagnetico degli ordigni speciali ha bruciato ogni circuito per decine di chilometri. Solo da una vecchia utilitaria degli anni Settanta, senza un chip a bordo, una radio ripete in loop il comunicato del governo: coprifuoco immediato su tutto il territorio nazionale. Chiunque venga trovato in strada sarà fermato dalle forze armate. Intorno a te, gente che corre a piedi, urla.' },
  { scene: 'bilancio', date: '20 dicembre 2026, le prime 24 ore', text: 'Nessuno saprà mai i numeri veri. Quelli che la radio ripeterà nei giorni seguenti sono questi: quasi sette milioni di morti nel paese in un solo giorno, più di undici milioni di feriti e ustionati. Le tre città più grandi non esistono più: lì soltanto, oltre quattro milioni di vittime. Gli ospedali sono scomparsi insieme alle città, l\'esercito insieme alle sue basi. Poi verranno la ricaduta, le ferite senza cure, la fame e il freddo.' },
  { scene: 'casa', date: '19 dicembre 2026, 16:15', text: 'Sei vivo, {nome}, e sei solo. Il telefono è morto: non sai dove sia la tua famiglia, loro non sanno dove sei tu, e non c\'è nessuno a cui chiedere. Hai addosso solo quello che ti portavi al lavoro. Fra mezz\'ora comincerà a cadere la cenere: devi arrivare a casa. Nessuno era preparato a questo. Nemmeno tu.' },
];

// Bersagli (fittizi) dell'attacco. kt = potenza in kilotoni.
export const STRIKES = [
  // le 20 città italiane più popolose: testate da 100 kt fatte esplodere in quota per il massimo dei danni
  { n: 'Roma', lat: 41.9028, lon: 12.4964, kt: 100 }, { n: 'Milano', lat: 45.4642, lon: 9.1900, kt: 100 }, { n: 'Napoli', lat: 40.8518, lon: 14.2681, kt: 100 },
  { n: 'Torino', lat: 45.0703, lon: 7.6869, kt: 100 }, { n: 'Palermo', lat: 38.1157, lon: 13.3615, kt: 100 }, { n: 'Genova', lat: 44.4056, lon: 8.9463, kt: 100 },
  { n: 'Bologna', lat: 44.4949, lon: 11.3426, kt: 100 }, { n: 'Firenze', lat: 43.7696, lon: 11.2558, kt: 100 }, { n: 'Bari', lat: 41.1171, lon: 16.8719, kt: 100 },
  { n: 'Catania', lat: 37.5079, lon: 15.0830, kt: 100 }, { n: 'Verona', lat: 45.4384, lon: 10.9916, kt: 100 }, { n: 'Venezia', lat: 45.4408, lon: 12.3155, kt: 100 },
  { n: 'Messina', lat: 38.1938, lon: 15.5540, kt: 100 }, { n: 'Padova', lat: 45.4064, lon: 11.8768, kt: 100 }, { n: 'Trieste', lat: 45.6495, lon: 13.7768, kt: 100 },
  { n: 'Parma', lat: 44.8015, lon: 10.3279, kt: 100 }, { n: 'Brescia', lat: 45.5416, lon: 10.2118, kt: 100 }, { n: 'Prato', lat: 43.8777, lon: 11.1023, kt: 100 },
  { n: 'Taranto', lat: 40.4644, lon: 17.2470, kt: 100 }, { n: 'Modena', lat: 44.6471, lon: 10.9252, kt: 100 },
  // le basi americane e NATO: Aviano e Ghedi custodivano le bombe nucleari
  { n: 'Aviano (base)', lat: 46.0310, lon: 12.5960, kt: 100, base: 1 }, { n: 'Ghedi (base)', lat: 45.4320, lon: 10.2680, kt: 100, base: 1 },
  { n: 'Vicenza (base)', lat: 45.5330, lon: 11.5670, kt: 100, base: 1 }, { n: 'Camp Darby (base)', lat: 43.6340, lon: 10.3100, kt: 100, base: 1 },
  { n: 'Sigonella (base)', lat: 37.4017, lon: 14.9222, kt: 100, base: 1 }, { n: 'Solbiate Olona (comando NATO)', lat: 45.6510, lon: 8.8800, kt: 100, base: 1 },
  { n: 'Poggio Renatico (comando NATO)', lat: 44.7650, lon: 11.4870, kt: 100, base: 1 }, { n: 'Lago Patria (comando NATO)', lat: 40.9380, lon: 14.0430, kt: 100, base: 1 },
];
// Il vento dopo l'attacco soffia verso est-nord-est (gradi, 0 = nord, 90 = est)
export const WIND_BEARING = 70;

export const START = { n: 'Casatenovo', lat: 45.6979, lon: 9.3129 };
// casa del protagonista e punto in cui l'auto si ferma il giorno 0 (GPS)
export const HOME_GPS = { lat: 45.672141, lon: 9.35003 };
export const START_GPS = { lat: 45.664488, lon: 9.355522 };
// Un altro personaggio: altra casa e altro punto di partenza, stessa storia. Tutte le mappe (proiezione, esagoni,
// mappa di dettaglio) ripartono dalla sua casa. La scelta sta nel browser e vale fino alla prossima nuova partita.
export const WORLD_KEY = 'dopo-sansone.world';
export const WORLD = (() => { try { const w = JSON.parse(localStorage.getItem(WORLD_KEY) || 'null'); return w && w.home && isFinite(w.home.lat) && isFinite(w.home.lon) ? w : null; } catch { return null; } })();
export const sameWorld = (a, b) => (!a && !b) || !!(a && b && a.home.lat === b.home.lat && a.home.lon === b.home.lon && a.start?.lat === b.start?.lat && a.start?.lon === b.start?.lon);
if (WORLD) {
  Object.assign(START, { n: WORLD.place || 'Casa', lat: WORLD.home.lat, lon: WORLD.home.lon });
  Object.assign(HOME_GPS, WORLD.home);
  // senza un punto di partenza scelto: l'auto si ferma circa 1 km a sud-est di casa, come nella storia
  Object.assign(START_GPS, WORLD.start || { lat: WORLD.home.lat - 0.0065, lon: WORLD.home.lon + 0.0085 });
}

export const TOWNS = [
  ['Milano', 45.4642, 9.19, 3], ['Torino', 45.0703, 7.6869, 3], ['Genova', 44.4056, 8.9463, 3], ['Venezia', 45.4408, 12.3155, 3],
  ['Firenze', 43.7696, 11.2558, 3], ['Bologna', 44.4949, 11.3426, 3], ['Verona', 45.4384, 10.9916, 2], ['Brescia', 45.5416, 10.2118, 2],
  ['Bergamo', 45.6983, 9.6773, 2], ['Como', 45.8081, 9.0852, 2], ['Lecco', 45.8566, 9.3977, 2], ['Monza', 45.5845, 9.2744, 2],
  ['Varese', 45.8206, 8.8251, 2], ['Novara', 45.4469, 8.6219, 2], ['Pavia', 45.1847, 9.1582, 2], ['Piacenza', 45.0526, 9.693, 2],
  ['Parma', 44.8015, 10.3279, 2], ['Cremona', 45.1332, 10.0227, 2], ['Padova', 45.4064, 11.8768, 2], ['Trento', 46.0748, 11.1217, 2],
  ['Bolzano', 46.4983, 11.3548, 2], ['Aosta', 45.7372, 7.3206, 2], ['Sondrio', 46.1699, 9.8715, 2], ['Lugano', 46.0037, 8.9511, 2],
  ['Vicenza', 45.5455, 11.5354, 2], ['Treviso', 45.6669, 12.243, 2], ['Mantova', 45.1564, 10.7914, 2], ['Modena', 44.6471, 10.9252, 2],
  ['Reggio Emilia', 44.6983, 10.6313, 2], ['Alessandria', 44.9124, 8.615, 2], ['Asti', 44.9008, 8.2064, 2], ['Cuneo', 44.3845, 7.5427, 2],
  ['La Spezia', 44.1025, 9.824, 2], ['Savona', 44.3091, 8.4772, 2], ['Udine', 46.0711, 13.2346, 2], ['Trieste', 45.6495, 13.7768, 2],
  ['Ferrara', 44.8381, 11.6198, 2], ['Ravenna', 44.4184, 12.2035, 2], ['Rimini', 44.0678, 12.5695, 2], ['Pisa', 43.7228, 10.4017, 2],
  ['Lucca', 43.8429, 10.5027, 2], ['Biella', 45.5665, 8.0532, 2], ['Vercelli', 45.3202, 8.4185, 2], ['Lodi', 45.3097, 9.5037, 2],
  ['Belluno', 46.1425, 12.2167, 2], ['Rovigo', 45.0698, 11.79, 2], ['Pordenone', 45.9569, 12.6605, 2], ['Imperia', 43.889, 8.0386, 2],
  ['Casatenovo', 45.6979, 9.3129, 1], ['Monticello Brianza', 45.7086, 9.3146, 1], ['Missaglia', 45.7064, 9.3361, 1],
  ['Besana in Brianza', 45.7015, 9.2869, 1], ['Arcore', 45.6276, 9.3236, 1], ['Usmate Velate', 45.6493, 9.3592, 1],
  ['Lomagna', 45.6667, 9.3745, 1], ['Barzanò', 45.7333, 9.3167, 1], ['Cassago Brianza', 45.7349, 9.2925, 1],
  ['Osnago', 45.6787, 9.3869, 1], ['Vimercate', 45.6127, 9.3683, 1], ['Carate Brianza', 45.6758, 9.2368, 1],
  ['Giussano', 45.6966, 9.2083, 1], ['Oggiono', 45.7908, 9.3462, 1], ['Erba', 45.8098, 9.2275, 1], ['Cantù', 45.7389, 9.1295, 1],
  ['Merate', 45.6973, 9.4196, 1], ['Seregno', 45.6505, 9.2046, 1], ['Lissone', 45.6136, 9.2445, 1], ['Agrate Brianza', 45.5768, 9.3505, 1],
  ['Cernusco Lombardone', 45.6944, 9.3986, 1], ['Viganò', 45.7255, 9.3262, 1], ['Sirtori', 45.7343, 9.3333, 1], ['Calco', 45.7263, 9.4140, 1],
  ['Valmadrera', 45.8487, 9.3613, 1], ['Mariano Comense', 45.6988, 9.1813, 1], ['Desio', 45.6186, 9.2093, 1], ['Bernareggio', 45.6474, 9.4044, 1],
  ['Robbiate', 45.6886, 9.4383, 1], ['Brivio', 45.7414, 9.4471, 1], ['Olgiate Molgora', 45.7290, 9.4000, 1], ['Rovagnate', 45.7160, 9.3680, 1],
];

// Classi di copertura del suolo (ESA WorldCover)
export const LAND = {
  0: { n: 'Mare', c: '#1d3346' }, 10: { n: 'Bosco', c: '#3f5b32' }, 20: { n: 'Arbusti', c: '#6f7442' },
  30: { n: 'Prati', c: '#8a8c56' }, 40: { n: 'Campi', c: '#a39463' }, 50: { n: 'Centro abitato', c: '#8d7f78' },
  60: { n: 'Roccia', c: '#9a958c' }, 70: { n: 'Neve e ghiacci', c: '#dfe3e6' }, 80: { n: 'Acqua', c: '#2e4f66' },
  90: { n: 'Palude', c: '#55664f' }, 95: { n: 'Palude', c: '#55664f' }, 100: { n: 'Pascolo alpino', c: '#7f8668' },
};

// ---------------- Oggetti ----------------
// cat: risorsa | cibo | acqua | medicina | attrezzo | vestito | varie
// food: [fame, sete, energia]; rad: mSv aggiunti; heal: salute
export const ITEMS = {
  // risorse
  ramo: { n: 'Ramo', cat: 'risorsa', w: 0.3, d: 'Legna secca, accende un fuoco.' },
  legno: { n: 'Ciocco di legno', cat: 'risorsa', w: 1.5, d: 'Si ottiene abbattendo alberi con un\'ascia.' },
  asse: { n: 'Asse di legno', cat: 'risorsa', w: 1, d: 'Per costruire strutture e barricare le porte. Si ricava dai ciocchi con la sega o si trova nei capannoni.' },
  sasso: { n: 'Sasso', cat: 'risorsa', w: 0.8, d: 'Pietra grezza.' },
  rottame: { n: 'Rottame metallico', cat: 'risorsa', w: 1, d: 'Lamiera e ferro recuperati.' },
  chiodi: { n: 'Chiodi', cat: 'risorsa', w: 0.01, d: 'Una manciata di chiodi.' },
  viti: { n: 'Viti e bulloni', cat: 'risorsa', w: 0.01, d: 'Minuteria metallica.' },
  stoffa: { n: 'Stoffa', cat: 'risorsa', w: 0.15, d: 'Stracci, lenzuola, vestiti strappati.' },
  corda: { n: 'Corda', cat: 'risorsa', w: 0.3, d: 'Lega, tende, sostiene.' },
  nastro: { n: 'Nastro adesivo', cat: 'risorsa', w: 0.15, d: 'Ripara quasi tutto.' },
  plastica: { n: 'Telo di plastica', cat: 'risorsa', w: 0.5, d: 'Impermeabile. Utile per raccogliere acqua o sigillare finestre.' },
  vetro: { n: 'Vetro', cat: 'risorsa', w: 0.4, d: 'Cocci di vetro.' },
  carta: { n: 'Carta', cat: 'risorsa', w: 0.02, d: 'Giornali, libri, cartone. Ottima esca.' },
  carbone: { n: 'Carbone di legna', cat: 'risorsa', w: 0.3, d: 'Si ottiene dal fuoco. Filtra acqua e aria.' },
  terra: { n: 'Sacco di terra', cat: 'risorsa', w: 3, d: 'Terra scavata con la pala.' },
  benzina: { n: 'Benzina (1 l)', cat: 'risorsa', w: 0.8, d: 'Combustibile. Si recupera dalle auto con un tubo.' },
  cavi: { n: 'Cavi elettrici', cat: 'risorsa', w: 0.3, d: 'Rame isolato.' },
  batteria: { n: 'Batterie', cat: 'risorsa', w: 0.025, d: 'Pile stilo di ricambio. Alimentano radio e contatore Geiger.' },
  batt_auto: { n: 'Batteria d\'auto', cat: 'risorsa', w: 12, d: 'Pesante, ma accumula energia.' },
  motore: { n: 'Motorino elettrico', cat: 'risorsa', w: 4, d: 'Smontato da un\'auto o un elettrodomestico.' },
  tubo: { n: 'Tubo di gomma', cat: 'risorsa', w: 0.3, d: 'Per travasare liquidi.' },
  semi: { n: 'Semi', cat: 'risorsa', w: 0.02, d: 'Bustine di semi da orto.' },
  sacco_sabbia: { n: 'Sacco di sabbia', cat: 'risorsa', w: 4, d: 'Ottima schermatura contro le radiazioni.' },
  pelle: { n: 'Pelle di animale', cat: 'risorsa', w: 0.5, d: '' },
  // cibo
  fagioli: { n: 'Scatoletta di fagioli', cat: 'cibo', w: 0.4, food: [30, 0, 5], d: 'Conservata: sicura da mangiare.' },
  tonno: { n: 'Tonno in scatola', cat: 'cibo', w: 0.16, food: [22, -5, 4], d: 'Proteine e sale.' },
  pasta: { n: 'Pasta secca', cat: 'cibo', w: 0.5, d: 'Va cotta in pentola con acqua, vicino al fuoco.' },
  pasta_cotta: { n: 'Piatto di pasta', cat: 'cibo', w: 0.4, food: [45, 5, 10], d: 'Caldo. Un lusso.' },
  cracker: { n: 'Cracker', cat: 'cibo', w: 0.15, food: [12, -6, 3], d: '' },
  biscotti: { n: 'Biscotti', cat: 'cibo', w: 0.25, food: [15, -3, 6], d: '' },
  cioccolato: { n: 'Tavoletta di cioccolato', cat: 'cibo', w: 0.1, food: [12, 0, 15], d: '' },
  mela: { n: 'Mela', cat: 'cibo', w: 0.2, food: [8, 6, 2], rad: 3, d: 'Era all\'aperto: un po\' contaminata.' },
  carne: { n: 'Carne cruda', cat: 'cibo', w: 0.5, food: [10, 0, 0], rad: 8, heal: -10, d: 'Va cotta sul fuoco.' },
  carne_cotta: { n: 'Carne cotta', cat: 'cibo', w: 0.4, food: [35, 0, 8], rad: 4, d: '' },
  verdura: { n: 'Verdura dell\'orto', cat: 'cibo', w: 0.3, food: [15, 4, 3], d: 'Coltivata al riparo.' },
  // acqua: le bottiglie sono da mezzo litro
  acqua: { n: 'Bottiglia d\'acqua', cat: 'acqua', w: 0.5, food: [0, 40, 0], empty: 'bottiglia', d: 'Mezzo litro di acqua minerale, sigillata.' },
  acqua_sporca: { n: 'Acqua contaminata', cat: 'acqua', w: 0.5, food: [0, 30, 0], rad: 25, heal: -8, empty: 'bottiglia', d: 'Da fiumi, laghi o pozzanghere. Va filtrata e bollita.' },
  acqua_filtrata: { n: 'Acqua filtrata', cat: 'acqua', w: 0.5, food: [0, 35, 0], rad: 3, heal: -3, empty: 'bottiglia', d: 'Meglio bollirla.' },
  acqua_radioattiva: { n: 'Acqua radioattiva', cat: 'acqua', w: 0.5, food: [0, 30, 0], rad: 220, heal: -15, empty: 'bottiglia', d: 'Acqua di superficie dopo la pioggia radioattiva. Bollirla non serve: va filtrata due volte.' },
  acqua_bollita: { n: 'Acqua bollita', cat: 'acqua', w: 0.5, food: [0, 38, 0], rad: 1, empty: 'bottiglia', d: 'Sicura da bere.' },
  bottiglia: { n: 'Bottiglia vuota', cat: 'varie', w: 0.02, d: 'Da mezzo litro. Si riempie alle fonti d\'acqua (E vicino all\'acqua).' },
  vino: { n: 'Bottiglia di vino', cat: 'acqua', w: 1, food: [3, 15, -5], heal: 2, empty: 'bottiglia', d: 'Scalda il cuore, non il corpo.' },
  // medicine
  bende: { n: 'Bende', cat: 'medicina', w: 0.03, heal: 15, d: 'Ferma le emorragie.' },
  disinfettante: { n: 'Disinfettante', cat: 'medicina', w: 0.3, heal: 8, d: '' },
  antidolorifici: { n: 'Antidolorifici', cat: 'medicina', w: 0.02, heal: 10, d: '' },
  antibiotici: { n: 'Antibiotici', cat: 'medicina', w: 0.02, heal: 25, d: 'Curano le infezioni.' },
  ioduro: { n: 'Ioduro di potassio', cat: 'medicina', w: 0.01, d: 'Protegge la tiroide: dimezza la dose assorbita per 12 ore.' },
  blu_prussia: { n: 'Blu di Prussia', cat: 'medicina', w: 0.02, d: 'Aiuta l\'organismo a espellere il cesio: riduce la dose accumulata.' },
  kit_medico: { n: 'Kit di pronto soccorso', cat: 'medicina', w: 0.5, heal: 45, d: '' },
  // attrezzi
  acciarino: { n: 'Acciarino', cat: 'attrezzo', w: 0.03, d: 'Pietra focaia da bushcraft: accende fuochi per sempre.' },
  telefono: { n: 'Smartphone', cat: 'attrezzo', w: 0.18, d: 'Morto: l\'impulso elettromagnetico l\'ha bruciato insieme a ogni altro chip nel raggio di 40 km. Non si accende più, ma dentro ci sono le foto della tua famiglia. Lo tieni lo stesso.' },
  accendino: { n: 'Accendino', cat: 'attrezzo', w: 0.02, d: 'Accende fuochi. Non si consuma.' },
  fiammiferi: { n: 'Fiammiferi', cat: 'attrezzo', w: 0.02, d: 'Una scatola: se ne usa una per fuoco.' },
  coltello: { n: 'Coltello', cat: 'attrezzo', w: 0.15, d: 'Taglia stoffa, corda e carne.' },
  ascia: { n: 'Ascia', cat: 'attrezzo', w: 1.5, d: 'Abbatte alberi (ciocchi di legno).' },
  ascia_pietra: { n: 'Ascia di pietra', cat: 'attrezzo', w: 1.2, d: 'Rozza, ma abbatte alberi.' },
  martello: { n: 'Martello', cat: 'attrezzo', w: 0.6, d: 'Per costruire con assi e chiodi, e per barricare le porte.' },
  sega: { n: 'Sega', cat: 'attrezzo', w: 0.6, d: 'Trasforma i ciocchi in assi.' },
  pala: { n: 'Pala', cat: 'attrezzo', w: 1.5, d: 'Scava terra (E sul terreno).' },
  piede_porco: { n: 'Piede di porco', cat: 'attrezzo', w: 1.5, d: 'Forza porte, casse e auto.' },
  chiave_inglese: { n: 'Chiave inglese', cat: 'attrezzo', w: 0.5, d: 'Smonta motori e batterie dalle auto.' },
  pentola: { n: 'Pentola', cat: 'attrezzo', w: 0.5, d: 'Per cucinare e bollire l\'acqua sul fuoco.' },
  torcia: { n: 'Torcia elettrica', cat: 'attrezzo', w: 0.15, d: 'Illumina la notte (T per accenderla e spegnerla). Le pile sono già dentro.' },
  torcia_impro: { n: 'Torcia improvvisata', cat: 'attrezzo', w: 0.4, d: 'Ramo, stoffa e benzina. Illumina per alcune ore.' },
  geiger: { n: 'Contatore Geiger', cat: 'attrezzo', w: 0.4, d: 'Mostra le radiazioni del luogo in cui ti trovi.' },
  radio: { n: 'Radio a manovella', cat: 'attrezzo', w: 0.35, d: 'Ascolta le trasmissioni (R).' },
  filtro: { n: 'Filtro per acqua', cat: 'attrezzo', w: 0.1, d: 'Trasforma l\'acqua contaminata in filtrata.' },
  lancia: { n: 'Lancia', cat: 'attrezzo', w: 1, d: 'Difesa e caccia.' },
  // vestiti
  giacca: { n: 'Giaccone invernale', cat: 'vestito', w: 1.5, warm: 25, d: 'Riduce il freddo.' },
  coperta: { n: 'Coperta', cat: 'vestito', w: 1.0, warm: 10, d: 'Scalda, e serve per un giaciglio.' },
  maschera: { n: 'Maschera antigas', cat: 'vestito', w: 0.5, prot: 0.35, d: 'Riduce la contaminazione all\'aperto.' },
  maschera_impro: { n: 'Maschera improvvisata', cat: 'vestito', w: 0.1, prot: 0.15, d: 'Stoffa e carbone.' },
  tuta: { n: 'Tuta protettiva', cat: 'vestito', w: 2, prot: 0.3, warm: 5, d: 'Tuta impermeabile da lavoro.' },
  zaino: { n: 'Zaino da trekking', cat: 'vestito', w: 1, cap: 20, d: 'Più capacità di carico.' },
  // varie
  mappa_carta: { n: 'Cartina stradale', cat: 'varie', w: 0.1, d: 'Ricordo di un\'altra epoca.' },
  foto: { n: 'Fotografia', cat: 'varie', w: 0.005, d: 'Una famiglia sorridente al mare.' },
  denaro: { n: 'Banconote', cat: 'varie', w: 0.005, d: 'Ormai buone solo per accendere il fuoco.' },
};

// Strutture costruibili (posizionate nel mondo)
export const STRUCTS = {
  fuoco: { n: 'Fuoco da campo', heat: 22, light: 6, d: 'Scalda, illumina, cuoce cibo e bolle l\'acqua. Brucia per 6 ore (E per aggiungere rami).' },
  giaciglio: { n: 'Giaciglio', sleep: 0.7, d: 'Per dormire (E).' },
  letto: { n: 'Letto rinforzato', sleep: 1, d: 'Sonno pieno (E).' },
  banco: { n: 'Banco da lavoro', d: 'Sblocca le costruzioni avanzate nelle vicinanze.' },
  cassa: { n: 'Cassa', d: 'Deposito per gli oggetti (E).' },
  barricata: { n: 'Barricata', wall: 1, d: 'Blocca un passaggio.' },
  muro_legno: { n: 'Muro di legno', wall: 1, d: 'Parete in assi.' },
  sacchi: { n: 'Muro di sacchi di sabbia', wall: 1, shield: 0.12, d: 'Ogni sacco vicino riduce le radiazioni.' },
  raccoglitore: { n: 'Raccoglitore di pioggia', d: 'Raccoglie acqua (E per riempire una bottiglia, ogni 6 ore).' },
  stufa: { n: 'Stufa a legna', heat: 30, light: 3, d: 'Ghisa e lamiera, col tubo che esce dal muro. Al chiuso scalda tutta la casa. Sulla piastra ci cucini di tutto e ci bolli l\'acqua. Si può smontare.' },
  camino: { n: 'Camino', heat: 28, light: 11, d: 'Pietra annerita e un parafuoco. Acceso scalda molto e illumina tutta la stanza. Sulla brace arrostisci carne, pesce, castagne e pane, e ci scaldi una pentola d\'acqua; per pasta, risotto e polenta serve una stufa o un fuoco.' },
  trappola: { n: 'Trappola a cassetta', d: 'Una cassetta di rami che si chiude a scatto. Lepri, conigli, fagiani: il doppio delle prede di un laccio (E per controllare).' },
  orto: { n: 'Orto', d: 'Dopo 3 giorni produce verdura (E).' },
  rifugio: { n: 'Rifugio schermato', shelter: 0.05, d: 'Dentro (sopra) la dose scende del 95%.' },
  bersaglio: { n: 'Bersaglio di paglia', d: 'Fieno pressato e legato su un telaio di rami, con i cerchi segnati a carbone. Per allenarti al tiro: frecce e dardi si riprendono quasi sempre interi.' },
  generatore: { n: 'Generatore', heat: 0, light: 10, d: 'Luce elettrica tutta la notte. Alimenta la radio.' },
};

// Ricette. out: oggetto prodotto | struct: struttura da piazzare.
// tools: attrezzi richiesti (non consumati); near: 'fuoco' | 'banco'
export const BOTT_L = 0.5; // litri in una bottiglia
// ingredienti che ne sostituiscono un altro nelle ricette: l'acqua in bottiglia sigillata vale come quella bollita
export const IN_ALT = { acqua_bollita: ['acqua'] };
export const RECIPES = [
  { struct: 'fuoco', in: { ramo: 5 }, any: ['acciarino', 'accendino', 'fiammiferi'], cat: 'Strutture' },
  { struct: 'giaciglio', in: { ramo: 6, stoffa: 4 }, cat: 'Strutture' },
  { struct: 'cassa', in: { asse: 4, chiodi: 4 }, tools: ['martello'], cat: 'Strutture' },
  { struct: 'cassa', in: { cassa_legno: 1 }, tools: [], cat: 'Strutture', label: 'Posa la cassa di legno che hai trovato' },
  { struct: 'banco', in: { asse: 6, chiodi: 6, viti: 2 }, tools: ['martello', 'sega'], cat: 'Strutture' },
  { struct: 'barricata', in: { asse: 3, chiodi: 4 }, tools: ['martello'], cat: 'Strutture' },
  { struct: 'muro_legno', in: { asse: 4, chiodi: 6 }, tools: ['martello'], near: 'banco', cat: 'Strutture' },
  { struct: 'sacchi', in: { sacco_sabbia: 2 }, cat: 'Strutture' },
  { struct: 'raccoglitore', in: { plastica: 2, ramo: 4, corda: 1 }, cat: 'Strutture' },
  { struct: 'bersaglio', in: { fieno: 2, ramo: 4, corda: 1 }, cat: 'Strutture' },
  { struct: 'letto', in: { asse: 6, chiodi: 6, coperta: 1, stoffa: 4 }, tools: ['martello'], near: 'banco', cat: 'Strutture' },
  { struct: 'stufa', in: { rottame: 10, viti: 4, tubo: 1 }, tools: ['martello', 'chiave_inglese'], near: 'banco', cat: 'Strutture' },
  { struct: 'orto', in: { semi: 1, terra: 3, acqua_bollita: 1 }, tools: ['pala'], cat: 'Strutture' },
  { struct: 'rifugio', in: { sacco_sabbia: 8, asse: 6, plastica: 2, nastro: 1 }, tools: ['martello'], near: 'banco', cat: 'Strutture' },
  { struct: 'generatore', in: { motore: 1, cavi: 3, rottame: 6, batt_auto: 1, benzina: 3 }, tools: ['chiave_inglese'], near: 'banco', cat: 'Strutture' },

  { out: { corda: 1 }, in: { stoffa: 3 }, tools: ['coltello'], cat: 'Materiali' },
  { out: { asse: 2 }, in: { legno: 1 }, tools: ['sega'], cat: 'Materiali' },
  { out: { sacco_sabbia: 1 }, in: { stoffa: 2, terra: 1 }, cat: 'Materiali' },
  { out: { carbone: 2 }, in: { legno: 1 }, near: 'fuoco', cat: 'Materiali' },
  { out: { stoffa: 3 }, in: { coperta: 1 }, tools: ['coltello'], cat: 'Materiali' },

  { out: { bende: 2 }, in: { stoffa: 2 }, cat: 'Sopravvivenza' },
  { out: { torcia_impro: 1 }, in: { ramo: 1, stoffa: 1, benzina: 1 }, cat: 'Sopravvivenza' },
  { out: { filtro: 1 }, in: { bottiglia: 1, stoffa: 2, carbone: 2 }, tools: ['coltello'], cat: 'Cibo e acqua' },
  { out: { maschera_impro: 1 }, in: { stoffa: 2, carbone: 1, nastro: 1 }, cat: 'Sopravvivenza' },
  { out: { acqua_filtrata: 1 }, in: { acqua_sporca: 1 }, tools: ['filtro'], cat: 'Cibo e acqua' },
  { out: { acqua_sporca: 1 }, in: { acqua_radioattiva: 1 }, tools: ['filtro'], cat: 'Cibo e acqua', label: 'Prima filtrata dell\'acqua radioattiva (resta contaminata)' },
  { out: { acqua_bollita: 1 }, in: { acqua_filtrata: 1 }, tools: ['pentola'], near: 'fuoco', cat: 'Cibo e acqua' },
  { out: { acqua_bollita: 1 }, in: { acqua_sporca: 1 }, tools: ['pentola'], near: 'fuoco', cat: 'Cibo e acqua', label: 'Acqua bollita (da contaminata, resta un po\' radioattiva)', radd: 8 },
  { out: { pasta_cotta: 1 }, in: { pasta: 1, acqua_bollita: 1 }, tools: ['pentola'], near: 'fuoco', cat: 'Cibo e acqua', ret: { bottiglia: 1 } },
  { out: { carne_cotta: 1 }, in: { carne: 1 }, near: 'fuoco', cat: 'Cibo e acqua' },

  { out: { ascia_pietra: 1 }, in: { ramo: 2, sasso: 2, corda: 1 }, cat: 'Attrezzi' },
  { out: { lancia: 1 }, in: { ramo: 2, corda: 1 }, tools: ['coltello'], cat: 'Attrezzi' },
  { out: { pentola: 1 }, in: { rottame: 3 }, tools: ['martello'], near: 'banco', cat: 'Cibo e acqua' },
  { out: { pala: 1 }, in: { rottame: 2, legno: 1, viti: 2 }, tools: ['martello'], near: 'banco', cat: 'Attrezzi' },
  { out: { radio: 1 }, in: { cavi: 2, batteria: 2, motore: 1, plastica: 1 }, tools: ['coltello'], near: 'banco', cat: 'Attrezzi', label: 'Radio a manovella (da recupero)' },
];

// Contenuto dei contenitori: [oggetto, probabilità, min, max]
export const LOOT = {
  armadio: [['stoffa', .7, 1, 4], ['giacca', .2, 1, 1], ['coperta', .35, 1, 1], ['zaino', .06, 1, 1], ['foto', .15, 1, 1], ['denaro', .2, 1, 1], ['tuta', .04, 1, 1]],
  frigo: [['acqua', .45, 1, 2], ['vino', .2, 1, 1], ['mela', .2, 1, 2], ['carne', .15, 1, 1]],
  dispensa: [['fagioli', .5, 1, 3], ['tonno', .4, 1, 2], ['pasta', .5, 1, 2], ['cracker', .35, 1, 2], ['biscotti', .3, 1, 1], ['acqua', .3, 1, 2], ['fiammiferi', .25, 1, 1], ['pentola', .2, 1, 1], ['cioccolato', .15, 1, 1]],
  cassetto: [['batteria', .35, 1, 4], ['accendino', .2, 1, 1], ['fiammiferi', .2, 1, 1], ['nastro', .2, 1, 1], ['carta', .5, 1, 3], ['coltello', .15, 1, 1], ['antidolorifici', .2, 1, 1], ['torcia', .12, 1, 1], ['denaro', .2, 1, 1], ['mappa_carta', .08, 1, 1], ['viti', .2, 2, 6]],
  bagno: [['bende', .4, 1, 2], ['disinfettante', .35, 1, 1], ['antidolorifici', .3, 1, 1], ['ioduro', .06, 1, 1], ['stoffa', .4, 1, 2], ['antibiotici', .08, 1, 1]],
  scaffale: [['fagioli', .5, 1, 4], ['tonno', .45, 1, 3], ['pasta', .5, 1, 3], ['acqua', .55, 1, 3], ['cracker', .4, 1, 3], ['biscotti', .4, 1, 2], ['cioccolato', .3, 1, 2], ['batteria', .25, 2, 4], ['fiammiferi', .2, 1, 2], ['vino', .2, 1, 2]],
  farmacia: [['bende', .7, 1, 4], ['disinfettante', .6, 1, 2], ['antidolorifici', .6, 1, 3], ['antibiotici', .35, 1, 2], ['ioduro', .45, 1, 3], ['blu_prussia', .15, 1, 1], ['kit_medico', .25, 1, 1], ['maschera', .1, 1, 1]],
  attrezzi: [['martello', .3, 1, 1], ['sega', .25, 1, 1], ['chiodi', .6, 4, 12], ['viti', .6, 4, 10], ['nastro', .5, 1, 2], ['corda', .4, 1, 2], ['chiave_inglese', .25, 1, 1], ['piede_porco', .15, 1, 1], ['ascia', .15, 1, 1], ['pala', .2, 1, 1], ['cavi', .4, 1, 3], ['tubo', .3, 1, 1], ['plastica', .4, 1, 2], ['semi', .2, 1, 2], ['geiger', .03, 1, 1], ['maschera', .06, 1, 1], ['tuta', .08, 1, 1], ['canna_pesca', .07, 1, 1], ['lenza', .1, 1, 2], ['ami', .1, 2, 6], ['cucchiaino', .05, 1, 2]],
  bancale: [['cassa_legno', .18, 1, 1], ['asse', .7, 2, 6], ['rottame', .6, 1, 4], ['plastica', .3, 1, 2], ['chiodi', .3, 2, 8], ['corda', .2, 1, 1], ['sacco_sabbia', .1, 1, 3], ['batt_auto', .05, 1, 1], ['motore', .08, 1, 1], ['lamiera', .25, 1, 2]],
  cassa_auto: [['acqua', .25, 1, 1], ['cracker', .2, 1, 1], ['torcia', .1, 1, 1], ['coperta', .15, 1, 1], ['mappa_carta', .3, 1, 1], ['kit_medico', .1, 1, 1], ['tubo', .1, 1, 1], ['chiave_inglese', .1, 1, 1], ['benzina', .1, 1, 2], ['canna_pesca', .03, 1, 1], ['lenza', .04, 1, 2], ['ami', .04, 2, 5]],
  scrivania: [['carta', .7, 1, 4], ['batteria', .3, 1, 2], ['nastro', .2, 1, 1], ['antidolorifici', .1, 1, 1], ['cavi', .25, 1, 2], ['radio', .03, 1, 1]],
  sacrestia: [['stoffa', .5, 2, 4], ['vino', .5, 1, 3], ['carta', .4, 1, 3], ['coperta', .3, 1, 2], ['fiammiferi', .5, 1, 2]],
  rifugio: [['acqua', .9, 3, 6], ['fagioli', .8, 2, 5], ['tonno', .6, 2, 4], ['ioduro', .7, 1, 3], ['geiger', .4, 1, 1], ['maschera', .5, 1, 2], ['radio', .4, 1, 1], ['kit_medico', .5, 1, 1], ['blu_prussia', .3, 1, 1], ['batteria', .6, 2, 6]],
};

// Trasmissioni radio (si sbloccano coi giorni)
// le trasmissioni radio in ordine di tempo: [giorno, ora, testo]. Si sentono solo dopo che sono andate in onda.
export const RADIO = [
  [0, '16:20', '...allarme nazionale... esplosioni nucleari sulla capitale... sulle città più grandi, una dopo l\'altra... colpite anche le basi militari... è in vigore il coprifuoco... chiunque sia all\'aperto cerchi subito riparo... le forze armate hanno ordine di fermare chiunque circoli...'],
  [0, '17:05', '...qui Protezione Civile... restate al chiuso... non uscite per almeno quarantotto ore... chiudete porte e finestre...'],
  [0, '18:40', '...comunicato del ministero della Difesa... insieme alle testate sono stati fatti esplodere ordigni speciali a impulso elettromagnetico... entro circa quaranta chilometri dai punti colpiti veicoli, telefoni e apparecchi elettronici sono fuori uso... non tentate di avviare i veicoli... i mezzi militari schermati restano operativi...'],
  [0, '21:30', '...il servizio meteorologico dell\'Aeronautica... un fronte di pioggia arriverà nella notte... la pioggia porterà a terra la ricaduta della nube... non trovatevi all\'aperto per nessun motivo... nei giorni successivi non bevete acqua di fiumi, laghi e pozzi aperti...'],
  [1, '08:00', '...le prime stime parlano di milioni di vittime... delle città più grandi non si hanno notizie... non ci sono più comunicazioni con le prefetture di venti province... gli ospedali ancora in funzione sono pochissimi...'],
  [1, '12:30', '...lo Stato maggiore comunica... gran parte dei reparti e delle installazioni militari è andata distrutta... le unità superstiti presidiano i capoluoghi... nei centri minori i cittadini si organizzino da soli...'],
  [1, '19:00', '...i centri di raccolta della zona non sono più in funzione... i superstiti sono in viaggio verso nord... non cercate di raggiungere i centri... ripeto, lì non c\'è più nessuno che possa aiutarvi...'],
  [2, '09:15', '...la nube si sposta verso est... evitare di bere acqua di superficie...'],
  [2, '16:00', '...del comando alleato qui vicino non resta niente... nessun militare in giro da ieri... chi ha armi le tenga pronte...'],
  [3, '10:00', '...qui Prefettura... le frecce bianche dipinte sull\'asfalto portavano al centro di accoglienza sulle colline a nord... quel centro è chiuso... non seguite più le frecce... ripeto... non seguite più le frecce...'],
  [5, '11:00', '...chiunque riceva questo messaggio... il ponte grande sul fiume è ancora in piedi... si può attraversare...'],
  [8, '14:00', '...siamo un gruppo di sopravvissuti, in un paese vicino a un lago... abbiamo medicine... cerchiamo carburante e semi...'],
  // il collasso (nuove voci sempre in fondo: i salvataggi ricordano la posizione di quelle già sentite)
  [5, '20:00', '...qui Prefettura... del personale di polizia e carabinieri si è presentato in servizio meno di un terzo... chi ha lasciato il proprio posto è pregato di rientrare... non saranno presi provvedimenti...'],
  [6, '18:30', '...a tutti i comandi stazione... i viveri per il personale finiscono domani... non abbiamo più carburante, né ordini da darvi... decidete secondo coscienza...'],
  [7, '06:10', '...ultimo messaggio della Prefettura... da stamattina le forze dell\'ordine civili non sono più operative... il coprifuoco non può più essere garantito... che ognuno protegga i suoi... chiudiamo le trasmissioni...'],
  [7, '12:00', '...Esercito Italiano, comando provvisorio... i reparti superstiti nella regione sono poche centinaia di uomini... apriamo presìdi di soccorso ad alcuni incroci principali... acqua, razioni e primo soccorso, fino a esaurimento... servono bende e medicinali, chiunque ne abbia...'],
  [9, '19:00', '...qui presidio... quattromila persone in coda e viveri per trecento... ripeto, viveri per trecento... se qualcuno al comando ci sente, rispondete... rispondete...'],
  [10, '21:15', '...questo canale adesso è nostro... e anche la strada, dal ponte fino alla cava... chi vuole passare paga... chi non paga lo sa già...'],
  [12, '08:00', '...a tutti i presìdi... le scorte sono finite... chi è circondato dalle bande si ritiri di notte, a piedi... lasciate i mezzi...'],
  [15, '20:00', '...non so se qualcuno ascolta... c\'è chi aspetta ancora gli ordini, e chi si è messo a darli... la pianura è divisa, zona per zona, e si sparano tutti... chi può salga in montagna... io spengo qui...'],
  // la notte del giorno zero nei centri di raccolta
  [0, '19:30', '...la Protezione civile e l\'Esercito hanno allestito centri di raccolta e smistamento in tutta la zona... aspettate a casa che vi vengano a prendere... non recatevi ai centri di vostra iniziativa...'],
  [0, '23:10', '...i centri di raccolta sono pieni... ripeto, pieni... non c\'è più acqua né posto al coperto... chi è per strada torni a casa, subito... la pioggia arriva prima dell\'alba...'],
  [1, '10:20', '...qualcuno dica che cosa è successo stanotte ai centri... noi eravamo fuori dal cancello... hanno sparato... poi ha cominciato a piovere... eravamo centinaia, adesso siamo in sei...'],
  // lealisti e reazionari
  [8, '21:00', '...cittadini... qui il governo provvisorio... le istituzioni sono al loro posto... i reparti fedeli mantengano le posizioni... attendete disposizioni... buonanotte...'],
  [9, '21:30', '...questo è per quelli con la stella sul braccio... il vostro governo è un nastro... ascoltate il colpo di tosse, a metà, sempre uguale... noi la valle ce la teniamo da soli, e nessuno ci ha fatto da padrone...'],
  [11, '21:00', '...cittadini... qui il governo provvisorio... le istituzioni sono al loro posto... i reparti fedeli mantengano le posizioni... attendete disposizioni... buonanotte...'],
  [13, '08:00', '...uomini in divisa contro uomini in divisa, sulla strada sotto il paese... mezz\'ora di spari... chi abita lì vicino non esca... ci sono dei feriti e nessuno va a prenderli...'],
];

// ================= ESPANSIONE: oggetti specifici degli edifici =================
Object.assign(ITEMS, {
  grimaldello: { n: 'Set di grimaldelli', cat: 'attrezzo', w: 0.05, d: 'Apre le serrature senza rumore, con pazienza.' },
  cacciavite: { n: 'Cacciavite', cat: 'attrezzo', w: 0.1, d: 'Forza le serrature e smonta piccole cose.' },
  nastro_rosso: { n: 'Nastro rosso', cat: 'varie', w: 0.01, d: 'Un pezzo di nastro che i tuoi ti hanno lasciato in un bunker. Ha un nodo: stanno bene.' },
  biglietto: { n: 'Biglietto della tua famiglia', cat: 'varie', w: 0.01, d: '«Sono passati i carabinieri, porta a porta. Ci portano in un centro di raccolta, non dicono dove. Non uscire, c\'è il coprifuoco. Ti aspettiamo. Ti vogliamo bene.»' },
  // difesa (il combattimento verrà definito più avanti)
  pistola: { n: 'Pistola semiautomatica', cat: 'difesa', w: 0.9, d: 'Calibro 9. Serve munizioni 9 mm.' },
  fucile: { n: 'Fucile da caccia', cat: 'difesa', w: 3.2, d: 'Doppietta calibro 12. Usa cartucce.' },
  carabina: { n: 'Carabina', cat: 'difesa', w: 3.6, d: 'Precisa sulla distanza. Usa munizioni da carabina.' },
  balestra: { n: 'Balestra', cat: 'difesa', w: 2.8, d: 'Silenziosa. I dardi si recuperano.' },
  arco: { n: 'Arco ricurvo', cat: 'difesa', w: 1.2, d: 'Leggero e silenzioso. Usa frecce, che si recuperano.' },
  pompa: { n: 'Fucile a pompa', cat: 'difesa', w: 3.3, d: 'Calibro 12, devastante da vicino. Usa cartucce.' },
  arco_compound: { n: 'Arco compound', cat: 'difesa', w: 1.8, d: 'Carrucole e mirino: più potente e preciso dell\'arco ricurvo, sempre silenzioso. Usa frecce, che si recuperano.' },
  ottica: { n: 'Ottica di precisione', cat: 'difesa', w: 0.4, d: 'Si monta da sola su carabina e balestra: la carabina arriva a 100 m invece di 60, la balestra a 50 invece di 35, con il 10% di precisione in più.' },
  moderatore: { n: 'Moderatore di suono', cat: 'difesa', w: 0.3, d: 'Si monta da solo su pistola e carabina: lo sparo si sente a 15 metri invece che a 45, e chi non ti ha visto non capisce da dove arriva.' },
  // le munizioni non pesano (w: 0): occupano solo un po' di spazio
  mun9: { n: 'Munizioni 9 mm', cat: 'difesa', w: 0, d: '' },
  cartucce: { n: 'Cartucce cal. 12', cat: 'difesa', w: 0, d: '' },
  mun_carabina: { n: 'Munizioni da carabina', cat: 'difesa', w: 0, d: '' },
  dardi: { n: 'Dardi per balestra', cat: 'difesa', w: 0, d: '' },
  frecce: { n: 'Frecce', cat: 'difesa', w: 0, d: 'Si possono fabbricare con rami e piume... o rami e nastro.' },
  machete: { n: 'Machete', cat: 'difesa', w: 0.7, d: 'Taglia rami e sterpaglie. Vale come ascia leggera.' },
  mazza: { n: 'Mazza da baseball', cat: 'difesa', w: 0.9, d: '' },
  spray: { n: 'Spray al peperoncino', cat: 'difesa', w: 0.06, d: 'In combattimento, fino a 3 m: acceca il nemico per due turni.' },
  giubbotto: { n: 'Giubbotto antiproiettile', cat: 'vestito', w: 3.5, armor: 0.4, warm: 5, d: 'Protegge il torace.' },
  elmetto: { n: 'Elmetto', cat: 'vestito', w: 1.2, armor: 0.15, d: '' },
  // campeggio e outdoor
  tenda: { n: 'Tenda da campeggio', cat: 'attrezzo', w: 2.0, d: 'Si monta come struttura: riparo per dormire ovunque.' },
  sacco_pelo: { n: 'Sacco a pelo invernale', cat: 'vestito', w: 1.4, warm: 15, d: 'Comfort fino a -10 °C.' },
  fornello_bio: { n: 'Fornello bushcraft a biomassa', cat: 'attrezzo', w: 0.45, d: 'Brucia rametti, pigne, cortecce: qualsiasi cosa che bruci. Ci cucini e ci bolli l\'acqua senza accendere un fuoco a terra (consuma un ramo a cottura).' },
  fornello: { n: 'Fornello da campo', cat: 'attrezzo', w: 0.4, d: 'Con una bombola cucina e bolle l\'acqua anche senza fuoco.' },
  bombola: { n: 'Bombola di gas', cat: 'risorsa', w: 0.4, d: 'Per il fornello da campo.' },
  pastiglie: { n: 'Pastiglie potabilizzanti', cat: 'medicina', w: 0.01, d: 'Rendono bevibile l\'acqua (non tolgono le radiazioni).' },
  binocolo: { n: 'Binocolo', cat: 'attrezzo', w: 0.5, d: 'Vedi fino a 400 m senza farti vedere: chi c\'è, quanti sono, se sono armati, se una porta è chiusa a chiave. Si usa da qui o con Maiusc+B.' },
  bussola: { n: 'Bussola', cat: 'attrezzo', w: 0.04, d: '' },
  razione: { n: 'Razione militare', cat: 'cibo', w: 0.6, food: [50, 5, 15], d: 'Pasto completo autoriscaldante.' },
  barretta: { n: 'Barretta energetica', cat: 'cibo', w: 0.05, food: [10, -2, 12], d: '' },
  scarponi: { n: 'Scarponi da montagna', cat: 'vestito', w: 1.2, warm: 6, d: '' },
  guanti: { n: 'Guanti imbottiti', cat: 'vestito', w: 0.15, warm: 5, d: '' },
  berretto: { n: 'Berretto di lana', cat: 'vestito', w: 0.08, warm: 4, d: '' },
  termico: { n: 'Intimo termico', cat: 'vestito', w: 0.3, warm: 10, d: '' },
  poncho: { n: 'Poncho impermeabile', cat: 'vestito', w: 0.4, prot: 0.1, d: 'Tiene la cenere lontana dai vestiti.' },
  canna_pesca: { n: 'Canna da pesca', cat: 'attrezzo', w: 0.8, d: 'Col mulinello: lanci a 14 metri e puoi dare filo a un pesce grosso. Si usa da riva, da un molo o da una barca (Maiusc+E). Se la lenza si spezza servono un amo e una lenza nuovi.' },
  canna_impro: { n: 'Canna improvvisata', cat: 'attrezzo', w: 0.5, d: 'Un ramo dritto con la lenza legata in cima. Lanci a 6 metri e i pesci sopra i due chili ti scappano quasi sempre.' },
  lenza: { n: 'Lenza', cat: 'risorsa', w: 0.01, d: 'Una matassina di filo da pesca: si rimette sulla canna quando si spezza.' },
  ami: { n: 'Ami', cat: 'risorsa', w: 0.002, d: 'Se la lenza si spezza, l\'amo se ne va col pesce.' },
  vermi: { n: 'Vermi', cat: 'risorsa', w: 0.005, d: 'L\'esca migliore per quasi tutti i pesci. Si trovano scavando la terra, più in fretta con una pala.' },
  cucchiaino: { n: 'Cucchiaino', cat: 'risorsa', w: 0.02, d: 'Un\'esca di metallo che luccica come un pesciolino: per lucci, trote e persici. Non si consuma, si perde solo se si spezza la lenza.' },
  guadino: { n: 'Guadino', cat: 'attrezzo', w: 0.6, d: 'Il retino per tirare a riva il pesce: senza, quelli sopra il chilo e mezzo a volte si slamano all\'ultimo.' },
  // sanità
  morfina: { n: 'Morfina', cat: 'medicina', w: 0.01, heal: 30, d: 'Contro il dolore grave.' },
  flebo: { n: 'Sacca per flebo', cat: 'medicina', w: 0.6, heal: 25, food: [0, 40, 0], d: 'Reidrata e stabilizza.' },
  kit_chir: { n: 'Kit chirurgico', cat: 'medicina', w: 0.7, heal: 55, d: 'Per ferite profonde.' },
  vitamine: { n: 'Vitamine', cat: 'medicina', w: 0.03, heal: 4, food: [2, 0, 10], d: '' },
  antibiotici_vet: { n: 'Antibiotici veterinari', cat: 'medicina', w: 0.02, heal: 18, d: 'Per animali. In mancanza d\'altro...' },
  siringhe: { n: 'Siringhe sterili', cat: 'risorsa', w: 0.01, d: '' },
  // costruzione ed energia
  cemento: { n: 'Sacco di cemento', cat: 'risorsa', w: 25, d: 'Pesantissimo, ma fa muri veri.' },
  mattoni: { n: 'Mattoni', cat: 'risorsa', w: 2.5, d: '' },
  tondino: { n: 'Tondino di ferro', cat: 'risorsa', w: 1.5, d: '' },
  lamiera: { n: 'Lamiera ondulata', cat: 'risorsa', w: 4, d: 'Inchiodata su una porta tiene più del doppio delle assi. Nei cantieri, nei negozi di bricolage, sui bancali; o dalle portiere di un\'auto, con un piede di porco.' },
  rete: { n: 'Rete metallica', cat: 'risorsa', w: 2, d: '' },
  filo_spinato: { n: 'Filo spinato', cat: 'risorsa', w: 1.5, d: '' },
  sabbia: { n: 'Sacco di sabbia sfusa', cat: 'risorsa', w: 5, d: 'Riempie i sacchi di sabbia.' },
  tanica: { n: 'Tanica vuota', cat: 'varie', w: 0.8, d: 'Per trasportare carburante.' },
  olio: { n: 'Olio motore', cat: 'risorsa', w: 1, d: 'Lubrifica, e brucia.' },
  estintore: { n: 'Estintore', cat: 'attrezzo', w: 4, d: '' },
  autorespiratore: { n: 'Maschera con autorespiratore', cat: 'vestito', w: 5, prot: 0.6, d: 'Dei Vigili del Fuoco: aria pulita per un po\'.' },
  tuta_ignifuga: { n: 'Tuta ignifuga', cat: 'vestito', w: 2.5, prot: 0.2, warm: 12, d: '' },
  pannello: { n: 'Pannello solare', cat: 'risorsa', w: 6, d: 'Anche sotto il cielo grigio, qualcosa produce.' },
  inverter: { n: 'Inverter', cat: 'risorsa', w: 1.5, d: '' },
  lampada: { n: 'Lampada LED', cat: 'attrezzo', w: 0.2, d: 'Illumina tutto intorno (T per accenderla e spegnerla).' },
  walkie: { n: 'Coppia di walkie-talkie', cat: 'attrezzo', w: 0.5, d: '' },
  powerbank: { n: 'Power bank', cat: 'risorsa', w: 0.3, d: 'Ricarica il telefono, una volta.' },
  // agricoltura e cibo di base
  concime: { n: 'Concime', cat: 'risorsa', w: 2, d: 'L\'orto cresce più in fretta.' },
  zappa: { n: 'Zappa', cat: 'attrezzo', w: 1.5, d: 'Scava come una pala.' },
  farina: { n: 'Farina', cat: 'cibo', w: 1, d: 'Con acqua e sale, sul fuoco, diventa pane.' },
  sale: { n: 'Sale', cat: 'risorsa', w: 0.5, d: 'Conserva la carne.' },
  zucchero: { n: 'Zucchero', cat: 'cibo', w: 1, food: [8, -4, 12], d: '' },
  riso: { n: 'Riso', cat: 'cibo', w: 1, d: 'Va cotto come la pasta.' },
  miele: { n: 'Barattolo di miele', cat: 'cibo', w: 0.5, food: [14, 0, 14], heal: 2, d: 'Non scade mai.' },
  pane: { n: 'Pane azzimo', cat: 'cibo', w: 0.3, food: [25, -4, 6], d: '' },
  carne_salata: { n: 'Carne salata', cat: 'cibo', w: 0.3, food: [30, -10, 6], rad: 2, d: 'Si conserva a lungo.' },
  pesce: { n: 'Pesce crudo', cat: 'cibo', w: 0.4, food: [8, 0, 0], rad: 12, heal: -6, d: 'Va cotto. Nei primi mesi è contaminato. A pezzi è un\'ottima esca per i predatori.' },
  pesce_cotto: { n: 'Pesce alla brace', cat: 'cibo', w: 0.35, food: [34, 0, 8], rad: 4, d: 'La pelle croccante, la carne bianca che si stacca dalla lisca.' },
  zuppa_pesce: { n: 'Zuppa di pesce', cat: 'cibo', w: 0.6, food: [42, 14, 10], rad: 4, d: 'Calda, densa: sazia e disseta.' },
  pesce_affumicato: { n: 'Pesce affumicato', cat: 'cibo', w: 0.25, food: [28, -5, 6], rad: 4, d: 'Dura settimane.' },
  // valori (baratto futuro)
  // le cose del castello
  sigillo_sole: { n: 'Sigillo del Sole', cat: 'varie', w: 0.1, d: 'Un disco d\'oro con un volto e dodici raggi. Sul bordo: «Tre lune e tre soli non aprono, tre sigilli sì». Va nel portale dei sotterranei.' },
  sigillo_luna: { n: 'Sigillo della Luna', cat: 'varie', w: 0.1, d: 'Un disco d\'argento annerito, con una falce sottile. Va nel portale dei sotterranei.' },
  sigillo_acqua: { n: 'Sigillo dell\'Acqua', cat: 'varie', w: 0.1, d: 'Un disco di vetro azzurro, freddo anche in tasca. Va nel portale dei sotterranei.' },
  spada_castellano: { n: 'Spada del castellano', cat: 'difesa', w: 1.4, d: 'Un metro d\'acciaio che nessuno ha lasciato arrugginire. Silenziosa, arriva lontano: è la migliore arma da mischia che ci sia.' },
  cotta_maglia: { n: 'Cotta di maglia', cat: 'vestito', w: 7, armor: 0.45, warm: 3, d: 'Migliaia di anelli. Pesa, ma ferma lame, morsi e una parte dei colpi.' },
  elmo_cavaliere: { n: 'Elmo del cavaliere', cat: 'vestito', w: 2, armor: 0.22, warm: 2, d: 'Acciaio, un pennacchio rosso, una fessura per gli occhi. Tiene più di un elmetto.' },
  mantello_lupo: { n: 'Mantello di lupo', cat: 'vestito', w: 2.5, warm: 34, prot: 0.08, d: 'Pelliccia folta e una fibbia d\'argento. Tiene più caldo di qualsiasi giacca.' },
  lanterna_castello: { n: 'Lanterna del guardiano', cat: 'attrezzo', w: 0.8, d: 'Ottone e vetro spesso, col suo olio. Illumina tutto intorno, e lontano (T per accenderla e spegnerla).' },
  corno: { n: 'Corno da caccia', cat: 'attrezzo', w: 0.6, d: 'Un suono che gela il sangue: chi ti dà la caccia nei paraggi, uomini e bestie, scappa. Poi per mezza giornata ti manca il fiato per rifarlo.' },
  astrolabio: { n: 'Astrolabio', cat: 'attrezzo', w: 0.5, d: 'Sole, stelle, ore. Con lui e un\'occhiata al cielo sai che tempo farà.' },
  elisir: { n: 'Elisir del castellano', cat: 'medicina', w: 0.2, d: 'Verde, amaro, bruciante. Rimette in piedi: ferite, stanchezza e una parte della dose. Lo rifai con l\'alambicco del castello.' },
  erbario: { n: 'Erbario del castellano', cat: 'varie', w: 0.8, book: 1, d: 'Duecento piante disegnate a mano, e a cosa servono (Usa).' },
  corona: { n: 'Corona', cat: 'varie', w: 0.4, d: 'Oro, granati, una perla mancante. Non serve a niente, e chiunque darebbe quello che ha per averla.' },
  calice: { n: 'Calice d\'oro', cat: 'varie', w: 0.3, d: 'Pesante, cesellato. Vale uno scambio importante.' },
  oro: { n: 'Oggetti d\'oro', cat: 'varie', w: 0.05, d: 'Fedi, catenine. Forse un giorno serviranno a barattare.' },
  sigarette: { n: 'Sigarette', cat: 'varie', w: 0.001, d: 'Le tue, e anche moneta di scambio. Si fumano dallo zaino (calmano e tolgono un po\' la fame).' },
  alcol: { n: 'Alcol denaturato', cat: 'risorsa', w: 0.5, d: 'Disinfetta e brucia.' },
});

Object.assign(STRUCTS, {
  tenda: { n: 'Tenda', sleep: 0.85, d: 'Dormi al riparo dal vento (E).' },
  muro_mattoni: { n: 'Muro di mattoni', wall: 1, shield: 0.2, d: 'Solido: schermatura migliore dei sacchi.' },
  filo: { n: 'Barriera di filo spinato', wall: 1, d: 'Tiene lontano chi non è invitato.' },
  grammofono: { n: 'Grammofono', d: 'Un grammofono a manovella, con la tromba d\'ottone. Quattro dischi, qualche graffio, nessuna pila.' },
  // il castello dell'isola: si trovano lì, non si costruiscono (castello.js)
  ...Object.fromEntries(Object.entries({ armatura: 'Armatura', monete: 'Mucchio d\'oro', botte: 'Botte', alambicco: 'Alambicco', scala_giu: 'Scala per i sotterranei', scala_su: 'Scala per la cantina', scala_torre: 'Scala della torre', scala_terrazzo: 'Scala per il terrazzo', statua: 'Statua', pozzo: 'Pozzo', stendardo: 'Stendardo', vasca: 'Vasca di marmo', sarcofago: 'Sarcofago', organo: 'Organo', portale: 'Portale di pietra', colonna: 'Colonna', forziere: 'Forziere', trono: 'Trono', telescopio: 'Telescopio', macina: 'Macina' }).map(([k, n]) => [k, { n, d: '' }])),
  braciere: { n: 'Braciere', light: 7, d: '' },
  solare: { n: 'Impianto solare', light: 8, d: 'Luce e corrente senza carburante (E per accendere).' },
});

RECIPES.push(
  { struct: 'tenda', in: { tenda: 1 }, cat: 'Strutture', label: 'Monta la tenda' },
  { struct: 'muro_mattoni', in: { mattoni: 6, cemento: 1, acqua_filtrata: 1 }, cat: 'Strutture' },
  { struct: 'filo', in: { filo_spinato: 1, ramo: 3 }, tools: ['coltello'], cat: 'Strutture' },
  { struct: 'solare', in: { pannello: 1, inverter: 1, batt_auto: 1, cavi: 2 }, tools: ['chiave_inglese'], near: 'banco', cat: 'Strutture' },
  { out: { sacco_sabbia: 2 }, in: { stoffa: 2, sabbia: 1 }, cat: 'Materiali', label: 'Sacchi di sabbia (da sabbia sfusa)' },
  { out: { frecce: 5 }, in: { ramo: 3, nastro: 1 }, tools: ['coltello'], cat: 'Attrezzi' },
  { out: { acqua_filtrata: 1 }, in: { acqua_sporca: 1, pastiglie: 1 }, cat: 'Cibo e acqua', label: 'Acqua con pastiglia (resta un po\' radioattiva)' },
  { out: { acqua_bollita: 1 }, in: { acqua_filtrata: 1, bombola: 1 }, tools: ['fornello', 'pentola'], cat: 'Cibo e acqua', label: 'Acqua bollita col fornello (consuma la bombola)' },
  { out: { pane: 3 }, in: { farina: 1, acqua_bollita: 1, sale: 1 }, near: 'fuoco', cat: 'Cibo e acqua', ret: { bottiglia: 1 } },
  { out: { carne_salata: 1 }, in: { carne: 1, sale: 1 }, tools: ['coltello'], cat: 'Cibo e acqua' },
  { out: { pesce_cotto: 1 }, in: { pesce: 1 }, near: 'fuoco', cat: 'Cibo e acqua' },
  { out: { zuppa_pesce: 2 }, in: { pesce: 2, acqua_bollita: 1 }, tools: ['pentola'], near: 'fuoco', cat: 'Cibo e acqua', label: 'Zuppa di pesce (2 piatti)', ret: { bottiglia: 1 } },
  { out: { pesce_affumicato: 3 }, in: { pesce: 3 }, near: 'fuoco', skill: ['conservazione', 1], cat: 'Cibo e acqua', label: 'Pesce affumicato (3)' },
  { out: { canna_impro: 1 }, in: { ramo: 1, lenza: 1, ami: 1 }, tools: ['coltello'], cat: 'Attrezzi' },
  { out: { lenza: 3 }, in: { paracord: 1 }, tools: ['coltello'], cat: 'Attrezzi', label: '3× Lenza (dai fili interni del paracord)' },
  { out: { lenza: 1 }, in: { corda: 1 }, tools: ['coltello'], cat: 'Attrezzi', label: 'Lenza (sfilando una corda)' },
  { out: { ami: 2 }, in: { chiodi: 2 }, tools: ['coltello'], cat: 'Attrezzi', label: '2× Ami (da chiodi sottili)' },
  { out: { cucchiaino: 2 }, in: { rottame: 1, ami: 2 }, tools: ['martello'], cat: 'Attrezzi', label: '2× Cucchiaino' },
  { out: { guadino: 1 }, in: { ramo: 2, stoffa: 2, corda: 1 }, tools: ['coltello'], cat: 'Attrezzi' },
  { out: { pasta_cotta: 2 }, in: { riso: 1, acqua_bollita: 1 }, tools: ['pentola'], near: 'fuoco', cat: 'Cibo e acqua', label: 'Risotto (2 piatti)', ret: { bottiglia: 1 } },
  { out: { disinfettante: 1 }, in: { alcol: 1 }, cat: 'Sopravvivenza' },
);

// Tabelle bottino aggiuntive: [oggetto, probabilità, min, max]
Object.assign(LOOT, {
  armeria_banco: [['mun9', .5, 10, 40], ['cartucce', .55, 6, 25], ['mun_carabina', .3, 5, 20], ['dardi', .2, 4, 10], ['frecce', .2, 5, 12], ['coltello', .35, 1, 1], ['spray', .35, 1, 2], ['binocolo', .2, 1, 1], ['giubbotto', .08, 1, 1], ['torcia', .3, 1, 1]],
  armeria_rastrelliera: [['fucile', .35, 1, 1], ['pistola', .3, 1, 1], ['carabina', .15, 1, 1], ['balestra', .15, 1, 1], ['arco', .12, 1, 1], ['machete', .25, 1, 1], ['elmetto', .1, 1, 1], ['pompa', .1, 1, 1], ['arco_compound', .08, 1, 1], ['ottica', .1, 1, 1], ['moderatore', .06, 1, 1]],
  brico: [['martello', .3, 1, 1], ['sega', .3, 1, 1], ['pala', .3, 1, 1], ['ascia', .2, 1, 1], ['chiodi', .6, 5, 30], ['viti', .6, 5, 30], ['corda', .45, 1, 3], ['nastro', .5, 1, 3], ['plastica', .45, 1, 3], ['tanica', .3, 1, 1], ['cavi', .35, 1, 4], ['tubo', .35, 1, 2], ['lampada', .2, 1, 1], ['batteria', .3, 2, 8], ['rete', .2, 1, 2], ['sabbia', .15, 1, 2], ['semi', .25, 1, 3], ['estintore', .1, 1, 1], ['chiave_inglese', .2, 1, 1], ['piede_porco', .15, 1, 1]],
  brico_bancale: [['asse', .7, 3, 10], ['mattoni', .3, 4, 12], ['cemento', .2, 1, 1], ['lamiera', .25, 1, 2], ['tondino', .25, 2, 5], ['sabbia', .3, 1, 3], ['pannello', .05, 1, 1]],
  sport: [['sacco_pelo', .35, 1, 1], ['tenda', .25, 1, 1], ['fornello', .3, 1, 1], ['bombola', .4, 1, 3], ['pastiglie', .35, 2, 10], ['bussola', .3, 1, 1], ['binocolo', .2, 1, 1], ['barretta', .5, 2, 8], ['scarponi', .3, 1, 1], ['guanti', .4, 1, 2], ['berretto', .4, 1, 2], ['termico', .35, 1, 2], ['poncho', .3, 1, 1], ['zaino', .2, 1, 1], ['canna_pesca', .35, 1, 1], ['lenza', .5, 1, 3], ['ami', .5, 3, 10], ['cucchiaino', .35, 1, 3], ['guadino', .2, 1, 1], ['mazza', .15, 1, 1], ['arco', .05, 1, 1], ['acciarino', .2, 1, 1], ['coltello', .2, 1, 1]],
  ospedale: [['bende', .7, 2, 6], ['disinfettante', .6, 1, 3], ['morfina', .25, 1, 3], ['flebo', .35, 1, 3], ['kit_chir', .15, 1, 1], ['antibiotici', .4, 1, 3], ['ioduro', .35, 1, 4], ['blu_prussia', .15, 1, 2], ['siringhe', .4, 2, 8], ['kit_medico', .2, 1, 1], ['maschera', .1, 1, 1], ['geiger', .03, 1, 1]],
  ambulatorio: [['bende', .5, 1, 3], ['disinfettante', .5, 1, 2], ['antidolorifici', .5, 1, 3], ['antibiotici', .25, 1, 2], ['vitamine', .3, 1, 2], ['siringhe', .3, 1, 4], ['kit_medico', .15, 1, 1], ['carta', .5, 1, 3]],
  veterinario: [['antibiotici_vet', .6, 1, 4], ['bende', .5, 1, 4], ['disinfettante', .5, 1, 2], ['siringhe', .4, 2, 6], ['kit_chir', .1, 1, 1], ['morfina', .08, 1, 1], ['cibo_animali', 0, 0, 0]],
  carabinieri_armi: [['pistola', .35, 1, 2], ['mun9', .6, 15, 60], ['carabina', .12, 1, 1], ['giubbotto', .35, 1, 1], ['elmetto', .25, 1, 1], ['spray', .3, 1, 2], ['walkie', .3, 1, 1], ['maschera', .3, 1, 1]],
  carabinieri: [['carta', .6, 1, 4], ['walkie', .15, 1, 1], ['torcia', .3, 1, 1], ['batteria', .35, 2, 6], ['razione', .15, 1, 2], ['mappa_carta', .3, 1, 1], ['manette', 0, 0, 0]],
  pompieri: [['autorespiratore', .25, 1, 1], ['tuta_ignifuga', .35, 1, 1], ['ascia', .4, 1, 1], ['estintore', .4, 1, 1], ['corda', .5, 1, 3], ['kit_medico', .3, 1, 1], ['torcia', .4, 1, 1], ['walkie', .25, 1, 1], ['piede_porco', .3, 1, 1], ['geiger', .08, 1, 1], ['maschera', .3, 1, 1]],
  officina: [['chiave_inglese', .45, 1, 1], ['olio', .5, 1, 3], ['batt_auto', .3, 1, 1], ['cavi', .4, 1, 3], ['tubo', .45, 1, 2], ['tanica', .4, 1, 1], ['benzina', .3, 1, 4], ['viti', .5, 3, 12], ['rottame', .5, 2, 5], ['motore', .2, 1, 1], ['nastro', .3, 1, 1], ['piede_porco', .2, 1, 1], ['guanti', .3, 1, 1]],
  elettronica: [['batteria', .6, 4, 16], ['lampada', .35, 1, 2], ['walkie', .2, 1, 1], ['powerbank', .4, 1, 3], ['cavi', .5, 1, 4], ['radio', .15, 1, 1], ['torcia', .3, 1, 1], ['motore', .2, 1, 1], ['inverter', .1, 1, 1], ['pannello', .06, 1, 1]],
  abbigliamento: [['giacca', .4, 1, 1], ['guanti', .45, 1, 2], ['berretto', .45, 1, 2], ['termico', .35, 1, 2], ['scarponi', .25, 1, 1], ['stoffa', .6, 2, 6], ['poncho', .15, 1, 1], ['zaino', .08, 1, 1]],
  panetteria: [['farina', .6, 1, 4], ['sale', .4, 1, 2], ['zucchero', .45, 1, 2], ['biscotti', .4, 1, 3], ['miele', .15, 1, 1], ['acqua', .3, 1, 2]],
  macelleria: [['sale', .6, 1, 3], ['coltello', .4, 1, 2], ['carne', .3, 1, 3], ['carne_salata', .35, 1, 3], ['plastica', .3, 1, 2]],
  vivaio: [['semi', .7, 1, 5], ['concime', .45, 1, 2], ['zappa', .3, 1, 1], ['pala', .3, 1, 1], ['tubo', .4, 1, 2], ['plastica', .45, 1, 3], ['sabbia', .25, 1, 2], ['guanti', .3, 1, 1], ['miele', .1, 1, 1]],
  agrario: [['semi', .5, 2, 6], ['concime', .5, 1, 3], ['rete', .35, 1, 2], ['filo_spinato', .35, 1, 2], ['tanica', .3, 1, 1], ['benzina', .25, 2, 6], ['zappa', .3, 1, 1], ['plastica', .4, 1, 3], ['sale', .2, 1, 2], ['antibiotici_vet', .15, 1, 2], ['corda', .4, 1, 2]],
  cantiere: [['mattoni', .5, 4, 12], ['cemento', .3, 1, 2], ['tondino', .45, 2, 6], ['lamiera', .35, 1, 3], ['asse', .5, 2, 8], ['sabbia', .45, 1, 3], ['chiodi', .4, 4, 15], ['rete', .3, 1, 2], ['tanica', .2, 1, 1], ['benzina', .15, 1, 3], ['pala', .25, 1, 1], ['elmetto', .2, 1, 1]],
  posta: [['carta', .8, 2, 6], ['nastro', .5, 1, 3], ['plastica', .3, 1, 2], ['stoffa', .3, 1, 2], ['denaro', .3, 1, 1]],
  banca: [['denaro', .8, 1, 3], ['oro', .3, 1, 3], ['carta', .5, 1, 4], ['torcia', .15, 1, 1]],
  supermercato_extra: [['riso', .35, 1, 3], ['zucchero', .3, 1, 2], ['sale', .3, 1, 2], ['miele', .1, 1, 1], ['alcol', .2, 1, 1], ['sigarette', .15, 1, 1]],
  // sorprese rare, ovunque
  raro: [['geiger', 1, 1, 1], ['radio', 1, 1, 1], ['kit_medico', 1, 1, 1], ['pistola', 1, 1, 1], ['sacco_pelo', 1, 1, 1], ['ioduro', 1, 2, 3], ['razione', 1, 1, 2], ['oro', 1, 1, 2], ['maschera', 1, 1, 1], ['fornello', 1, 1, 1]],
});
// l'armeria vicino a Casatenovo: roba che c'è di sicuro, divisa fra i suoi contenitori (il resto è a caso, come altrove)
export const ARMERIA_STOCK = {
  armadio: [{ fucile: 1, pompa: 1, cartucce: 20 }, { carabina: 1, ottica: 1, mun_carabina: 20 }, { pistola: 1, moderatore: 1, mun9: 40 }, { giubbotto: 1, elmetto: 1, spray: 2 }],
  scaffale: [{ arco: 1, frecce: 12 }, { balestra: 1, dardi: 10 }, { arco_compound: 1, frecce: 12 }, { coltello: 1, binocolo: 1, torcia: 1, manuale_caccia: 1 }],
  cassetto: [{ cartucce: 10, spray: 1 }],
};
// grimaldelli e cacciaviti
LOOT.attrezzi.push(['cacciavite', .4, 1, 1], ['grimaldello', .04, 1, 1]); LOOT.cassetto.push(['cacciavite', .15, 1, 1]); LOOT.brico.push(['cacciavite', .4, 1, 2], ['grimaldello', .05, 1, 1]);
LOOT.officina.push(['cacciavite', .5, 1, 2]); LOOT.carabinieri.push(['grimaldello', .25, 1, 1]); LOOT.raro.push(['grimaldello', 1, 1, 1]); LOOT.cassa_auto.push(['cacciavite', .15, 1, 1]);
// pulizia segnaposto
LOOT.veterinario = LOOT.veterinario.filter(r => ITEMS[r[0]]); LOOT.carabinieri = LOOT.carabinieri.filter(r => ITEMS[r[0]]);

// Tipi di edificio "speciali": nome, protezione (sh = fattore radiazioni dentro), colore tetto,
// dimensioni [wMin,wMax,hMin,hMax,margine], pavimento, disposizione e bottino per contenitore.
// loot: { contenitore: [tabella, nome mostrato] }  — contenitori: scaffale, armadio, bancale, attrezzi, cassetto, scrivania, frigo, dispensa
export const BUILDINGS = {
  isola: { n: 'La casa sull\'isola', d: 'Una casa dell\'Ottocento, lunga e bassa, su un\'isola privata in mezzo al fiume. Abbandonata da sessant\'anni: si rimette a posto un lavoro alla volta.', sh: 0.25, roof: '#8f4e37', dims: [28, 29, 17, 18, 0], floor: 'WOOD', layout: 'rooms', rooms: [], loot: {} },
  faro: { n: 'Il magazzino', d: 'La torretta sulla punta sud dell\'isola, tonda come la prua di una nave: dentro c\'è il laboratorio, con gli attrezzi per tutti i lavori dell\'isola e i banchi, e accanto il deposito dei materiali.', sh: 0.2, roof: '#7d4a38', dims: [7, 8, 7, 8, 0], floor: 'WOOD', layout: 'rooms', rooms: [],
    loot: { bancale: ['faro_materiali', 'Bancale coperto da un telo'], scaffale: ['faro_scaffale', 'Scaffale dei materiali'], attrezzi: ['faro_attrezzi', 'Parete degli attrezzi'], cassetto: ['faro_minuteria', 'Cassettiera della minuteria'], armadio: ['faro_armadio', 'Armadio da lavoro'], scrivania: ['faro_scrivania', 'Scrittoio'] } },
  castello: { n: 'Il castello sull\'isola', d: 'Mura spesse due metri, quattro torri, una corte sotto una vetrata, stanze su stanze e sotto, scavati nella roccia, i sotterranei. Nessuno lo segna sulle carte.', sh: 0.08, roof: '#6f6c66', dims: [22, 24, 22, 24, 0], floor: 'CONC', layout: 'rooms', rooms: [],
    loot: { armadio: ['castello_armadio', 'Armadio di noce'], cassetto: ['castello_cassetto', 'Cassettone'], dispensa: ['castello_dispensa', 'Dispensa'], scaffale: ['castello_scaffale', 'Scaffale'], attrezzi: ['castello_armi', 'Rastrelliera'], farmacia: ['castello_erbe', 'Scaffale delle erbe'], bancale: ['castello_materiali', 'Casse e materiali'], scrivania: ['castello_scrivania', 'Scrittoio'], bagno: ['castello_bagno', 'Mobile da toeletta'] } },
  barcone: { n: 'Barcone', d: 'Una grande barca da lago ormeggiata al largo: cabine, salone, cucina, ricovero per i cavalli.', sh: 0.4, roof: '#7a5a3c', dims: [30, 31, 11, 12, 0], floor: 'WOOD', layout: 'rooms', rooms: [],
    loot: { armadio: ['barcone_armadio', 'Armadio di bordo'], cassetto: ['barcone_cassetto', 'Cassetto'], dispensa: ['barcone_cambusa', 'Cambusa'], frigo: ['barcone_frigo', 'Frigorifero di bordo'], bagno: ['bagno', 'Mobiletto del bagno'], scaffale: ['barcone_cambusa', 'Scaffale della cambusa'], bancale: ['barcone_stiva', 'Casse in stiva'], attrezzi: ['barcone_attrezzi', 'Banco di sala macchine'] } },
  armeria: { n: 'Armeria', d: 'Negozio di armi e caccia. Vetrine blindate, rastrelliere dietro il bancone.', sh: 0.4, roof: '#5f5a52', dims: [9, 12, 8, 10, 0], floor: 'TILES', layout: 'shop',
    loot: { scaffale: ['armeria_banco', 'Espositore'], armadio: ['armeria_rastrelliera', 'Rastrelliera delle armi'], cassetto: ['armeria_banco', 'Cassetto del bancone'] } },
  brico: { n: 'Centro bricolage', d: 'Grande negozio fai-da-te: corsie di attrezzi, legname e materiali in fondo.', sh: 0.65, roof: '#8f8b80', dims: [18, 24, 16, 22, 0], floor: 'CONC', layout: 'shop',
    loot: { scaffale: ['brico', 'Scaffale'], bancale: ['brico_bancale', 'Bancale di materiali'], attrezzi: ['brico', 'Espositore attrezzi'] } },
  sport: { n: 'Articoli sportivi e outdoor', d: 'Campeggio, montagna, pesca: il paradiso del sopravvissuto.', sh: 0.5, roof: '#566a5c', dims: [11, 15, 10, 13, 0], floor: 'WOOD', layout: 'shop',
    loot: { scaffale: ['sport', 'Scaffale'], armadio: ['sport', 'Appendiabiti'], cassetto: ['sport', 'Cassa'] } },
  ospedale: { n: 'Ospedale', d: 'Corsie, sale visita e un magazzino farmaci. Spesso già saccheggiato.', sh: 0.25, roof: '#cfcac0', dims: [18, 24, 16, 22, 1], floor: 'TILES', layout: 'rooms', rooms: ['corsia', 'magazzino', 'corsia', 'ufficio', 'bagno', 'corsia'],
    loot: { armadio: ['ospedale', 'Armadio farmaci'], cassetto: ['ospedale', 'Carrello medico'], bagno: ['ospedale', 'Armadietto'], scrivania: ['ambulatorio', 'Scrivania'], scaffale: ['ospedale', 'Scaffale del magazzino'] } },
  ambulatorio: { n: 'Ambulatorio medico', d: 'Studio del medico di base.', sh: 0.4, roof: '#8d8a84', dims: [9, 12, 8, 10, 1], floor: 'TILES', layout: 'rooms', rooms: ['ufficio', 'ambulatorio', 'bagno'],
    loot: { armadio: ['ambulatorio', 'Armadietto dei farmaci'], cassetto: ['ambulatorio', 'Cassettiera'], scrivania: ['ambulatorio', 'Scrivania del medico'] } },
  veterinario: { n: 'Clinica veterinaria', d: 'Farmaci per animali, ma i principi attivi sono gli stessi.', sh: 0.45, roof: '#7a8578', dims: [9, 12, 8, 10, 1], floor: 'TILES', layout: 'rooms', rooms: ['ambulatorio', 'ufficio', 'bagno'],
    loot: { armadio: ['veterinario', 'Armadio dei medicinali'], cassetto: ['veterinario', 'Cassettiera'], scrivania: ['ambulatorio', 'Scrivania'] } },
  carabinieri: { n: 'Caserma dei Carabinieri', d: 'Uffici, camerate e un\'armeria chiusa a chiave.', sh: 0.2, roof: '#6a5d52', dims: [14, 18, 12, 16, 1], floor: 'CONC', layout: 'rooms', rooms: ['armeria', 'ufficio', 'camerata', 'ufficio', 'bagno'],
    loot: { armadio: ['carabinieri_armi', 'Armadio blindato'], scrivania: ['carabinieri', 'Scrivania'], cassetto: ['carabinieri', 'Archivio'] } },
  pompieri: { n: 'Caserma dei Vigili del Fuoco', d: 'Rimessa dei mezzi e magazzino attrezzature.', sh: 0.45, roof: '#9b3a2e', dims: [16, 20, 12, 16, 0], floor: 'CONC', layout: 'garage',
    loot: { armadio: ['pompieri', 'Armadietto di squadra'], attrezzi: ['pompieri', 'Rastrelliera attrezzi'], bancale: ['pompieri', 'Scaffale'] } },
  officina: { n: 'Officina meccanica', d: 'Ponti sollevatori, auto a metà riparazione, attrezzi ovunque.', sh: 0.6, roof: '#7b7f84', dims: [12, 16, 10, 14, 0], floor: 'CONC', layout: 'garage',
    loot: { attrezzi: ['officina', 'Banco del meccanico'], bancale: ['officina', 'Scaffale ricambi'], armadio: ['officina', 'Armadietto'] } },
  elettronica: { n: 'Negozio di elettronica', d: 'Elettrodomestici, pile, lampade. Qualcosa funziona ancora.', sh: 0.5, roof: '#6c7078', dims: [10, 14, 9, 12, 0], floor: 'TILES', layout: 'shop',
    loot: { scaffale: ['elettronica', 'Scaffale'], cassetto: ['elettronica', 'Magazzino'] } },
  abbigliamento: { n: 'Negozio di abbigliamento', d: 'Giacche, maglioni, scarpe: il freddo si combatte qui.', sh: 0.5, roof: '#7a6670', dims: [9, 13, 8, 11, 0], floor: 'WOOD', layout: 'shop',
    loot: { scaffale: ['abbigliamento', 'Espositore'], armadio: ['abbigliamento', 'Appendiabiti'] } },
  panetteria: { n: 'Panetteria', d: 'Farina, zucchero, lievito: ingredienti che durano.', sh: 0.45, roof: '#8a6a4a', dims: [8, 11, 8, 10, 0], floor: 'TILES', layout: 'shop',
    loot: { scaffale: ['panetteria', 'Scaffale'], dispensa: ['panetteria', 'Dispensa del laboratorio'] } },
  macelleria: { n: 'Macelleria', d: 'Senza corrente la carne fresca è persa. Sale e coltelli no.', sh: 0.45, roof: '#7d4f4a', dims: [8, 11, 8, 10, 0], floor: 'TILES', layout: 'shop',
    loot: { scaffale: ['macelleria', 'Banco frigo'], frigo: ['macelleria', 'Cella frigorifera'] } },
  vivaio: { n: 'Vivaio e garden center', d: 'Semi, attrezzi da orto, serre e teli.', sh: 0.75, roof: '#7fa08a', dims: [14, 20, 12, 18, 0], floor: 'DIRT', layout: 'shop',
    loot: { scaffale: ['vivaio', 'Bancone'], bancale: ['vivaio', 'Bancale'], attrezzi: ['vivaio', 'Attrezzi da giardino'] } },
  agrario: { n: 'Consorzio agrario', d: 'Magazzino per agricoltori: sementi, recinzioni, carburante agricolo.', sh: 0.65, roof: '#8a7a58', dims: [14, 20, 12, 16, 0], floor: 'CONC', layout: 'garage',
    loot: { bancale: ['agrario', 'Bancale'], attrezzi: ['agrario', 'Scaffale'], armadio: ['agrario', 'Armadio'] } },
  cantiere: { n: 'Cantiere edile', d: 'Un palazzo a metà: materiali da costruzione all\'aperto.', sh: 0.9, roof: '#a59a86', dims: [12, 16, 10, 14, 1], floor: 'CONC', layout: 'site',
    loot: { bancale: ['cantiere', 'Bancale di materiali'], attrezzi: ['cantiere', 'Container attrezzi'] } },
  posta: { n: 'Ufficio postale', d: 'Pacchi mai consegnati: dentro può esserci di tutto.', sh: 0.4, roof: '#c9a93a', dims: [10, 13, 9, 11, 0], floor: 'TILES', layout: 'rooms', rooms: ['sportello', 'magazzino', 'ufficio'],
    loot: { scaffale: ['posta', 'Pacchi in giacenza'], scrivania: ['posta', 'Sportello'], cassetto: ['posta', 'Cassettiera'] } },
  banca: { n: 'Banca', d: 'Il caveau è aperto. Il denaro non vale più nulla. L\'oro forse sì.', sh: 0.15, roof: '#6a6660', dims: [10, 13, 9, 12, 0], floor: 'TILES', layout: 'rooms', rooms: ['sportello', 'caveau', 'ufficio'],
    loot: { armadio: ['banca', 'Cassette di sicurezza'], scrivania: ['banca', 'Scrivania'], cassetto: ['banca', 'Cassetto'] } },
};

// ---------- attrezzatura di casa del protagonista, peso reale ----------
Object.assign(ITEMS, {
  zaino: { n: 'Zaino da sopravvivenza', cat: 'vestito', w: 2.1, wear: true, d: 'Il tuo zaino da sopravvivenza: grande, schienale imbottito e cintura in vita. Porti comodo fino a 26 kg.' },
  machete: { n: 'Machete', cat: 'difesa', w: 0.6, d: 'Lama da 45 cm. Taglia rami e sterpaglie, vale come ascia leggera. Arma da mischia.' },
  tomahawk: { n: 'Tomahawk da lancio', cat: 'difesa', w: 0.45, d: 'Uno dei tre del set. Si lancia fino a 7 m in silenzio (clic destro sul bersaglio), poi va recuperato.' },
  bussola: { n: 'Bussola', cat: 'attrezzo', w: 0.04, d: 'Indica il nord. Sulle mappe mostra la tua direzione.' },
  bussola_or: { n: 'Bussola da orienteering', cat: 'attrezzo', w: 0.03, d: 'Bussola a piastra per misurare rotte sulla carta.' },
  pala_pieghevole: { n: 'Pala pieghevole multifunzione', cat: 'attrezzo', w: 1, as: ['pala'], d: 'Pala, piccone e sega in un attrezzo. Scava, e all\'occorrenza è un\'arma.' },
  torcia: { n: 'Torcia elettrica', cat: 'attrezzo', w: 0.15, d: 'Illumina la notte (consuma batterie).' },
  powerbank: { n: 'Battery bank', cat: 'risorsa', w: 0.4, d: '20.000 mAh. Ricarica il drone tre volte (Usa).' },
  drone: { n: 'Drone', cat: 'attrezzo', w: 0.5, d: 'Mini drone pieghevole. Usa: sale a 100 m, gira in cerchio per 30 minuti e perlustra 1 km tutto intorno (di più, con la pratica), segnalando luoghi di interesse, persone, animali e pericoli. Piccolo e silenzioso: lo nota solo chi è a pochi passi. Puoi farlo atterrare quando vuoi e tenere la batteria che avanza. Batteria per 2 voli.' },
  sacco_pelo_n: { n: 'Sacco a pelo', cat: 'vestito', w: 1.1, warm: 8, noWear: true, d: 'Sacco a pelo normale, comfort fino a 5 °C. Meglio di niente, a dicembre.' },
  sacco_pelo: { n: 'Sacco a pelo invernale', cat: 'vestito', w: 1.6, warm: 15, noWear: true, d: 'Comfort fino a -10 °C.' },
  coperta: { n: 'Coperta', cat: 'vestito', w: 1.2, warm: 10, noWear: true, d: 'Scalda, e serve per un giaciglio.' },
  paracord: { n: 'Paracord 15 m', cat: 'risorsa', w: 0.12, d: 'Cordino militare da 15 metri. Si taglia in spezzoni di corda.' },
  coltellino: { n: 'Coltellino svizzero', cat: 'attrezzo', w: 0.08, as: ['coltello', 'cacciavite'], d: 'Lama, cacciavite, apriscatole, seghetto. Vale come coltello e come cacciavite.' },
  abiti_lavoro: { n: 'Maglione e pantaloni', cat: 'vestito', w: 1.1, warm: 8, wear: true, d: 'Quello che avevi addosso al lavoro: maglione di lana e pantaloni di tela.' },
  giacca_lavoro: { n: 'Giacca da mezza stagione', cat: 'vestito', w: 0.9, warm: 10, wear: true, d: 'Va bene per la città, non per un inverno così.' },
  scarpe_citta: { n: 'Scarpe da città', cat: 'vestito', w: 0.8, warm: 2, wear: true, d: 'Comode in ufficio, scivolose sul ghiaccio.' },
  vestiti_inv: { n: 'Vestiti invernali', cat: 'vestito', w: 1.2, warm: 14, wear: true, d: 'Pile, maglia termica e pantaloni imbottiti.' },
  giacca: { n: 'Giaccone invernale', cat: 'vestito', w: 1.3, warm: 25, wear: true, d: 'Riduce il freddo.' },
  cappello: { n: 'Cappello da trekking', cat: 'vestito', w: 0.1, warm: 4, wear: true, d: 'Tesa larga, paraorecchie: ripara da freddo e cenere.' },
  scarpe_trek: { n: 'Scarpe da trekking', cat: 'vestito', w: 1.2, warm: 4, wear: true, d: 'Impermeabili, suola Vibram. Camminare costa meno fatica.' },
  chiave_rip: { n: 'Chiave del ripostiglio', cat: 'varie', w: 0.02, d: 'La chiave della stanza degli attrezzi al piano terra.' },
});
// ingombri dei pezzi grandi già esistenti
for (const [k, v] of Object.entries({ tenda: 6, fucile: 4, carabina: 4, balestra: 5, arco: 3, lancia: 4, ascia: 2, pala: 3, zappa: 3, mazza: 2.5, sega: 1.5, pentola: 3, tanica: 10, benzina: 1.2, estintore: 5, autorespiratore: 12, giubbotto: 4, elmetto: 3, tuta: 3, tuta_ignifuga: 5, lamiera: 8, asse: 4, mattoni: 2, legno: 2, ramo: 1.5, cemento: 18, rottame: 1, motore: 6, batt_auto: 8, pannello: 15, inverter: 3, cavi: 1, tubo: 1.5, plastica: 1, rete: 4, sabbia: 15, terra: 3, fornello: 1.5, bombola: 1, radio: 0.6, geiger: 0.5, binocolo: 0.7, kit_medico: 1, scarponi: 3, poncho: 0.8, termico: 1 }))
  if (ITEMS[k]) ITEMS[k].v = v;
for (const k of ['termico', 'scarponi', 'guanti', 'berretto', 'poncho', 'tuta', 'tuta_ignifuga', 'elmetto', 'giubbotto', 'maschera', 'maschera_impro', 'autorespiratore']) if (ITEMS[k]) ITEMS[k].wear = true;
// cosa trovi in casa tua (il protagonista se lo ricorda, ma va cercato)
export const HOME_GEAR = [
  // [oggetto, quantità, dove può essere]
  ['zaino', 1, ['armadio']], ['vestiti_inv', 1, ['armadio']], ['giacca', 1, ['armadio']], ['cappello', 1, ['armadio', 'cassetto']], ['scarpe_trek', 1, ['armadio']],
  ['torcia', 1, ['cassetto', 'dispensa']], ['carta_topografica', 1, ['cassetto', 'armadio']], ['powerbank', 1, ['cassetto']], ['bussola', 1, ['cassetto', 'armadio']], ['guida_rifugi', 1, ['cassetto', 'armadio']], ['coltellino', 1, ['cassetto', 'bagno']],
  // la chiave del ripostiglio: nello svuotatasche dell'ingresso, nella prima stanza dove entri
  ['chiave_rip', 1, ['ingresso']],
  // nel ripostiglio al piano terra, l'unica stanza chiusa a chiave: tutta la roba da sopravvivenza
  ['machete', 1, ['attrezzi']], ['tomahawk', 3, ['attrezzi']], ['pala_pieghevole', 1, ['attrezzi']],
  ['fornello_bio', 1, ['scaffale']], ['drone', 1, ['scaffale']], ['sacco_pelo_n', 1, ['scaffale']], ['paracord', 1, ['scaffale']], ['bussola_or', 1, ['scaffale']],
];
Object.assign(ITEMS, {
  cassa_legno: { n: 'Cassa di legno vuota', cat: 'attrezzo', w: 5, d: 'Una cassa robusta col coperchio. Posala dove vuoi (C, Strutture) e usala per lasciare la roba al sicuro.' },
  sella: { n: 'Sella e briglie', cat: 'attrezzo', w: 6, d: 'Sella da maneggio con briglie, sottosella e sottopancia. Sul cavallo ci appendi borse, armi e attrezzi (8 pezzi, 25 kg) e leghi il carico dietro (8 colli, 50 kg).' },
  borse_sella: { n: 'Borse da sella', cat: 'attrezzo', w: 2, d: 'Due bisacce di cuoio da appendere alla sella: fino a 60 kg che porta il cavallo, non tu.' },
  biada: { n: 'Sacco di biada', cat: 'risorsa', w: 3, d: 'Avena e orzo per i cavalli: nutre più del fieno e pesa meno.' },
});
RECIPES.push({ out: { corda: 3 }, in: { paracord: 1 }, tools: ['coltello'], cat: 'Materiali', label: 'Taglia il paracord in 3 spezzoni di corda' });
Object.assign(ITEMS, {
  uova: { n: 'Uova', cat: 'cibo', w: 0.06, food: [8, 1, 3], d: 'Di gallina o di papera. Si mangiano anche crude.' },
  latte: { n: 'Latte fresco', cat: 'acqua', w: 0.5, food: [10, 22, 4], empty: 'bottiglia', d: 'Munto da poco. Va bevuto in giornata.' },
  fieno: { n: 'Fieno', cat: 'risorsa', w: 1, d: 'Nutre mucche, cavalli e capre. Fa anche da giaciglio.' },
});
// ---------- abilità: manuali, raccolta nella natura, ricette legate alle abilità ----------
Object.assign(ITEMS, {
  manuale_bushcraft: { n: 'Manuale di bushcraft', cat: 'varie', w: 0.5, book: 1, d: 'Fuoco, legna, acqua, ripari. Leggerlo insegna (Usa).' },
  manuale_caccia: { n: 'Manuale del cacciatore', cat: 'varie', w: 0.4, book: 1, d: 'Trappole, macellazione, conservazione della carne (Usa).' },
  manuale_meccanica: { n: 'Manuale di meccanica', cat: 'varie', w: 0.6, book: 1, d: 'Motori, attrezzi, riparazioni (Usa).' },
  manuale_elettrico: { n: 'Manuale dell\'elettricista', cat: 'varie', w: 0.5, book: 1, d: 'Cavi, batterie, pannelli solari (Usa).' },
  manuale_soccorso: { n: 'Manuale di primo soccorso', cat: 'varie', w: 0.3, book: 1, d: 'Ferite, emorragie, fratture (Usa).' },
  manuale_vela: { n: 'Manuale di vela', cat: 'varie', w: 0.3, book: 1, d: 'Andature, nodi, virate, vento forte (Usa).' },
  manuale_volo: { n: 'Manuale di volo', cat: 'varie', w: 0.4, book: 1, d: 'Decollo, virate, atterraggio, idrovolanti e ultraleggeri. Pieno di appunti a matita (Usa).' },
  manuale_scasso: { n: 'Manuale del fabbro', cat: 'varie', w: 0.3, book: 1, d: 'Come funzionano le serrature (Usa).' },
  manuale_botanica: { n: 'Guida a piante e funghi', cat: 'varie', w: 0.4, book: 1, d: 'Erbe commestibili e medicinali, funghi, orto (Usa).' },
  bacche: { n: 'Bacche', cat: 'cibo', w: 0.08, food: [5, 2, 2], rad: 6, d: 'Rosa canina, biancospino, prugnolo: poche calorie, molta vitamina C.' },
  erbe: { n: 'Erbe commestibili', cat: 'cibo', w: 0.05, food: [5, 2, 1], rad: 5, d: 'Tarassaco, cicoria selvatica, ortica. Meglio cotte.' },
  erbe_med: { n: 'Erbe medicinali', cat: 'medicina', w: 0.03, heal: 8, d: 'Achillea e piantaggine: tamponano le ferite e fermano il sangue.' },
  castagne: { n: 'Castagne', cat: 'cibo', w: 0.3, food: [10, -2, 4], rad: 6, d: 'Crude sono dure: arrostiscile.' },
  castagne_arr: { n: 'Castagne arrosto', cat: 'cibo', w: 0.25, food: [22, -2, 8], rad: 4, d: '' },
  funghi: { n: 'Funghi', cat: 'cibo', w: 0.2, food: [7, 1, 2], rad: 22, d: 'Commestibili, ma i funghi accumulano il cesio: pochi e cotti.' },
  funghi_dubbi: { n: 'Funghi (non riconosciuti)', cat: 'cibo', w: 0.2, food: [7, 1, 2], rad: 22, poison: 0.45, d: 'Potrebbero essere velenosi.' },
  funghi_cotti: { n: 'Funghi trifolati', cat: 'cibo', w: 0.2, food: [14, 0, 3], rad: 14, d: '' },
  carne_essiccata: { n: 'Carne essiccata', cat: 'cibo', w: 0.2, food: [26, -6, 6], rad: 3, d: 'Seccata al fumo: dura mesi.' },
});
RECIPES.push(
  { out: { castagne_arr: 1 }, in: { castagne: 2 }, near: 'fuoco', cat: 'Cibo e acqua', label: 'Castagne arrosto' },
  { out: { funghi_cotti: 1 }, in: { funghi: 2 }, tools: ['pentola'], near: 'fuoco', cat: 'Cibo e acqua', label: 'Funghi trifolati' },
  { out: { carne_essiccata: 2 }, in: { carne: 2 }, near: 'fuoco', skill: ['conservazione', 1], cat: 'Cibo e acqua', label: 'Carne essiccata al fumo (2)' },
  { out: { kit_medico: 1 }, in: { bende: 2, disinfettante: 1, erbe_med: 2 }, skill: ['soccorso', 3], cat: 'Sopravvivenza', label: 'Kit medico improvvisato' },
  { out: { bende: 2 }, in: { erbe_med: 2, stoffa: 1 }, skill: ['raccolta', 1], cat: 'Sopravvivenza', label: 'Impacco di erbe (2 bende)' },
);
// ricette che richiedono un'abilità
for (const r of RECIPES) {
  if (r.struct === 'muro_legno') r.skill = ['ripari', 0];
  if (r.struct === 'rifugio') r.skill = ['ripari', 2];
  if (r.struct === 'stufa') r.skill = ['bricolage', 1];
  if (r.struct === 'solare') r.skill = ['elettricita', 0];
  if (r.struct === 'generatore') r.skill = ['elettricita', 1];
  if (r.struct === 'orto') r.skill = ['coltivazione', 0];
  if (r.out?.carne_salata) r.skill = ['conservazione', 0];
}
// dove si trovano i manuali
for (const [t, m, p] of [['sport', 'manuale_vela', .1], ['posta', 'manuale_vela', .05], ['posta', 'manuale_bushcraft', .12], ['posta', 'manuale_meccanica', .08], ['sport', 'manuale_bushcraft', .3], ['sport', 'manuale_caccia', .2], ['armeria_banco', 'manuale_caccia', .25],
  ['officina', 'manuale_meccanica', .35], ['elettronica', 'manuale_elettrico', .35], ['brico', 'manuale_elettrico', .15], ['brico', 'manuale_meccanica', .12], ['farmacia', 'manuale_soccorso', .25],
  ['cassetto', 'manuale_botanica', .04], ['cassetto', 'manuale_soccorso', .03], ['ferramenta', 'manuale_scasso', .2], ['vivaio', 'manuale_botanica', .4], ['agrario', 'manuale_botanica', .3]])
  if (LOOT[t]) LOOT[t].push([m, p, 1, 1]);
// ---------- trasformare i materiali trovati (ricette volutamente astratte, da gioco) ----------
Object.assign(ITEMS, {
  chimici: { n: 'Prodotti chimici', cat: 'risorsa', w: 1, d: 'Solventi, detergenti, diserbanti. Da maneggiare con cura.' },
  cuoio: { n: 'Cuoio', cat: 'risorsa', w: 0.4, d: 'Pelle conciata: resistente e flessibile.' },
  lama: { n: 'Lama grezza', cat: 'risorsa', w: 0.3, d: 'Metallo affilato al banco: serve per coltelli e lance.' },
  innesco: { n: 'Innesco elettrico', cat: 'risorsa', w: 0.05, d: 'Batteria, interruttore e cavi: un circuito che fa scattare qualcosa a distanza.' },
  composto: { n: 'Composto instabile', cat: 'risorsa', w: 1.5, d: 'Ottenuto da prodotti agricoli e chimici. Instabile: lontano dal fuoco.' },
  guanto_falco: { n: 'Guanto da falconiere', cat: 'attrezzo', w: 0.4, d: 'Cuoio doppio fino al gomito, coi geti da legare alle zampe. Per avvicinare e tenere i rapaci: vale come i guanti, e sul pugno si spaventano la metà delle volte. Basta averlo con te.' },
  molotov: { n: 'Molotov', cat: 'difesa', w: 0.8, d: 'Bottiglia incendiaria. Si lancia fino a 8 m: brucia chi è vicino al punto d\'impatto e mette in fuga gli animali. Molto rumorosa.' },
  carica: { n: 'Carica esplosiva', cat: 'difesa', w: 2, d: 'Fa saltare qualsiasi porta chiusa a chiave, o si lancia fino a 6 m. Si sente a chilometri.' },
});
RECIPES.push(
  { out: { cuoio: 1 }, in: { pelle: 1, sale: 1 }, tools: ['coltello'], cat: 'Materiali', label: 'Concia la pelle (cuoio)' },
  { out: { guanti: 1 }, in: { cuoio: 2, corda: 1 }, tools: ['coltello'], skill: ['bricolage', 1], cat: 'Materiali', label: 'Guanti di cuoio' },
  { out: { guanto_falco: 1 }, in: { cuoio: 3, corda: 1 }, tools: ['coltello'], skill: ['falconeria', 1], cat: 'Attrezzi', label: 'Guanto da falconiere' },
  { out: { lama: 1 }, in: { rottame: 2 }, tools: ['martello'], near: 'banco', skill: ['bricolage', 1], cat: 'Materiali', label: 'Ricava una lama dal rottame' },
  { out: { coltello: 1 }, in: { lama: 1, legno: 1, nastro: 1 }, cat: 'Attrezzi', label: 'Coltello artigianale' },
  { out: { machete: 1 }, in: { lama: 2, legno: 1, cuoio: 1 }, near: 'banco', skill: ['bricolage', 3], cat: 'Attrezzi', label: 'Machete artigianale' },
  { out: { arco: 1 }, in: { legno: 1, corda: 2 }, tools: ['coltello'], skill: ['tiro', 2], cat: 'Attrezzi', label: 'Arco di frassino' },
  { out: { frecce: 6 }, in: { ramo: 3, lama: 1, nastro: 1 }, tools: ['coltello'], skill: ['tiro', 1], cat: 'Attrezzi', label: 'Frecce (6)' },
  { out: { innesco: 1 }, in: { batteria: 2, cavi: 1, nastro: 1 }, skill: ['elettricita', 1], cat: 'Materiali', label: 'Innesco elettrico' },
  { out: { molotov: 1 }, in: { bottiglia: 1, benzina: 1, stoffa: 1 }, skill: ['chimica', 0], cat: 'Armi improvvisate' },
  { out: { composto: 1 }, in: { concime: 2, chimici: 1 }, near: 'banco', skill: ['chimica', 2], cat: 'Armi improvvisate', label: 'Composto instabile' },
  { out: { carica: 1 }, in: { composto: 1, tubo: 1, innesco: 1, nastro: 1 }, near: 'banco', skill: ['chimica', 3], cat: 'Armi improvvisate', label: 'Carica esplosiva' },
);
for (const [t, p] of [['brico', .35], ['agrario', .35], ['supermercato_extra', .15], ['officina', .25], ['ferramenta', .3]]) if (LOOT[t]) LOOT[t].push(['chimici', p, 1, 2]);
// ---------- montagna: rifugi, bivacchi, baite, attrezzatura alpina ----------
Object.assign(ITEMS, {
  ramponi: { n: 'Ramponi', cat: 'attrezzo', w: 0.9, d: 'Punte d\'acciaio sotto gli scarponi: sul ghiaccio e sui pendii innevati non scivoli quasi più.' },
  piccozza: { n: 'Piccozza', cat: 'difesa', w: 0.5, d: 'Ti tiene sui pendii ripidi e frena le scivolate. In mano a chi sa usarla è anche un\'arma.' },
  ciaspole: { n: 'Ciaspole', cat: 'attrezzo', w: 1.8, d: 'Racchette da neve: nella neve fresca affondi molto meno e cammini quasi al passo normale.' },
  cartina_sentieri: { n: 'Carta dei sentieri', cat: 'attrezzo', w: 0.05, d: 'Carta escursionistica 1:25.000 con rifugi e bivacchi. Nella mappa dell\'esagono li vedi anche se non ci sei stato.' },
  farina_mais: { n: 'Farina di mais', cat: 'cibo', w: 1, d: 'Va cotta in pentola con acqua, vicino al fuoco: polenta.' },
  polenta: { n: 'Polenta', cat: 'cibo', w: 0.6, food: [50, -4, 10], d: 'Calda, densa, sazia per ore.' },
  grappa: { n: 'Grappa', cat: 'cibo', w: 0.8, food: [0, -6, 4], d: 'Scalda per un attimo, ma fa disperdere il calore. Utile come disinfettante.' },
});
LOOT.rifugio_dispensa = [['farina_mais', .6, 1, 3], ['pasta', .5, 1, 3], ['fagioli', .5, 1, 4], ['tonno', .35, 1, 3], ['cioccolato', .3, 1, 3], ['barretta', .3, 1, 4], ['grappa', .35, 1, 2], ['acqua', .3, 1, 3], ['fiammiferi', .5, 1, 2], ['pentola', .4, 1, 1], ['sale', .5, 1, 2]];
LOOT.rifugio_armadio = [['coperta', .7, 1, 3], ['sacco_pelo', .3, 1, 1], ['termico', .3, 1, 2], ['berretto', .3, 1, 2], ['guanti', .3, 1, 2], ['scarponi', .15, 1, 1], ['ramponi', .25, 1, 1], ['piccozza', .2, 1, 1], ['ciaspole', .2, 1, 1], ['corda', .3, 1, 2]];
LOOT.rifugio_cassetto = [['cartina_sentieri', .5, 1, 1], ['bussola', .25, 1, 1], ['kit_medico', .25, 1, 1], ['bende', .5, 1, 3], ['torcia', .25, 1, 1], ['batteria', .4, 1, 4], ['radio', .12, 1, 1], ['carta', .5, 1, 3]];
LOOT.bivacco = [['coperta', .7, 1, 2], ['fiammiferi', .5, 1, 1], ['barretta', .5, 1, 3], ['cioccolato', .3, 1, 2], ['bende', .35, 1, 2], ['cartina_sentieri', .35, 1, 1], ['acqua', .25, 1, 1]];
LOOT.baita = [['legno', .6, 1, 3], ['ramo', .5, 2, 5], ['coperta', .4, 1, 1], ['farina_mais', .3, 1, 1], ['pentola', .3, 1, 1], ['ascia', .12, 1, 1], ['corda', .25, 1, 1], ['fiammiferi', .3, 1, 1], ['grappa', .2, 1, 1]];
for (const [t, m, p] of [['sport', 'ramponi', .2], ['sport', 'piccozza', .15], ['sport', 'ciaspole', .2], ['sport', 'cartina_sentieri', .3], ['posta', 'cartina_sentieri', .05], ['dispensa', 'farina_mais', .12]]) if (LOOT[t]) LOOT[t].push([m, p, 1, 1]);
Object.assign(BUILDINGS, {
  rifugio_alpino: { n: 'Rifugio alpino', d: 'Muri di pietra spessi, una stufa, cuccette e una dispensa pensata per l\'inverno. Lontano da tutto: il posto più sicuro che ci sia, se riesci ad arrivarci.', sh: 0.3, roof: '#6d6a66', dims: [12, 15, 9, 12, 1], floor: 'WOOD', layout: 'rooms', rooms: ['refettorio', 'camerata', 'cucina', 'camerata', 'bagno'],
    loot: { dispensa: ['rifugio_dispensa', 'Dispensa del rifugio'], armadio: ['rifugio_armadio', 'Armadio del rifugio'], cassetto: ['rifugio_cassetto', 'Cassetto'], frigo: ['rifugio_dispensa', 'Ghiacciaia'] } },
  bivacco: { n: 'Bivacco fisso', d: 'Una botte di lamiera rossa ancorata alla roccia: qualche branda, coperte, un registro. Pochi metri quadri che possono salvarti la vita.', sh: 0.85, roof: '#c0392b', dims: [6, 7, 6, 6, 0], floor: 'WOOD', layout: 'rooms', rooms: ['bivacco'],
    loot: { armadio: ['bivacco', 'Cassone del bivacco'], cassetto: ['bivacco', 'Cassetta'] } },
  baita: { n: 'Baita', d: 'Pietra e legno, tetto in piode. Chiusa per l\'inverno.', sh: 0.4, roof: '#5f5d5a', dims: [7, 9, 6, 8, 1], floor: 'WOOD', layout: 'rooms', rooms: ['baita'],
    loot: { armadio: ['baita', 'Cassapanca'], dispensa: ['baita', 'Credenza'], cassetto: ['cassetto', 'Cassetto'] } },
});
RECIPES.push({ out: { polenta: 2 }, in: { farina_mais: 1, acqua_bollita: 1 }, tools: ['pentola'], near: 'fuoco', skill: ['cucina', 0], cat: 'Cibo e acqua', ret: { bottiglia: 1 }, label: 'Polenta' });
// ---------- carte del territorio ----------
Object.assign(ITEMS, {
  carta_stradale: { n: 'Atlante stradale', cat: 'attrezzo', w: 0.4, d: 'Strade, paesi e confini. Sulla mappa principale vedi tutta la regione e in quella dell\'esagono le strade e i paesi, ma non cosa c\'è dentro.' },
  carta_topografica: { n: 'Carta topografica 1:25.000', cat: 'attrezzo', w: 0.05, d: 'Ogni casa, ogni sentiero, ogni fontana della zona in cui l\'hai trovata: conosci in dettaglio il suo esagono e quelli intorno.' },
});
for (const [t, m, p] of [['cassa_auto', 'carta_stradale', .18], ['scrivania', 'carta_stradale', .05], ['posta', 'carta_stradale', .2], ['posta', 'carta_topografica', .15],
  ['carabinieri', 'carta_topografica', .5], ['carabinieri', 'carta_stradale', .3], ['sport', 'carta_topografica', .3], ['scrivania', 'carta_topografica', .03], ['cassetto', 'carta_topografica', .015], ['rifugio_cassetto', 'carta_topografica', .4], ['pompieri', 'carta_topografica', .35], ['agrario', 'carta_topografica', .15]])
  if (LOOT[t]) LOOT[t].push([m, p, 1, 1]);

// ---------- la guida ai rifugi: la mappa con tutti i rifugi e i bivacchi veri della regione (rifugi.js) ----------
ITEMS.guida_rifugi = { n: 'Guida ai rifugi', cat: 'attrezzo', w: 0.35, d: 'Un libretto sgualcito con la mappa pieghevole di tutti i rifugi e i bivacchi della regione. Consultala per trovare quelli più comodi da raggiungere da dove sei.' };
for (const [t, p] of [['cassetto', .012], ['scrivania', .04], ['posta', .2], ['sport', .45], ['cassa_auto', .04], ['rifugio_cassetto', .5], ['bivacco', .15], ['baita', .1]]) LOOT[t].push(['guida_rifugi', p, 1, 1]);

// ---------- veicoli ----------
Object.assign(ITEMS, {
  gasolio: { n: 'Gasolio (1 l)', cat: 'risorsa', w: 0.85, d: 'Per i motori diesel: fuoristrada, furgoni, camper, trattori. Si travasa dai serbatoi con un tubo.' },
  ruota: { n: 'Ruota di scorta', cat: 'risorsa', w: 11, d: 'Cerchio e gomma, smontati da un\'auto ferma. Per cambiare una gomma a terra (serve una chiave inglese).' },
  centralina: { n: 'Centralina d\'auto', cat: 'risorsa', w: 0.6, d: 'Il cervello elettronico di un motore moderno. Montata su un\'auto che l\'impulso ha fermato, può farla ripartire (Meccanica 3).' },
  catene: { n: 'Catene da neve', cat: 'attrezzo', w: 7, d: 'Si montano sulle ruote di un fuoristrada o di un\'auto: nella neve alta e sul ghiaccio fanno la differenza.' },
  chiavi_auto: { n: 'Chiavi d\'auto', cat: 'attrezzo', w: 0.05, d: 'Un mazzo di chiavi con il telecomando. Aprono e avviano il mezzo parcheggiato vicino a dove le hai trovate.' },
});
LOOT.officina.push(['centralina', .35, 1, 1], ['ruota', .3, 1, 1], ['catene', .25, 1, 1], ['gasolio', .3, 2, 8]);
// i barconi di Lecco: chi li teneva era ben fornito
Object.assign(LOOT, {
  // il castello dell'isola
  castello_armadio: [['coperta', .5, 1, 2], ['stoffa', .7, 2, 5], ['giacca', .2, 1, 1], ['guanti', .3, 1, 1], ['berretto', .3, 1, 1], ['cuoio', .3, 1, 2]],
  castello_cassetto: [['fiammiferi', .5, 1, 3], ['stoffa', .5, 1, 3], ['oro', .35, 1, 2], ['carte_gioco', .15, 1, 1], ['batteria', .3, 1, 3]],
  castello_dispensa: [['fagioli', .7, 1, 3], ['riso', .6, 1, 2], ['farina', .5, 1, 2], ['sale', .5, 1, 1], ['miele', .5, 1, 1], ['biscotti', .4, 1, 2]],
  castello_scaffale: [['corda', .5, 1, 2], ['bottiglia', .6, 1, 3], ['fagioli', .4, 1, 2], ['vino', .4, 1, 1], ['semi', .4, 1, 2], ['chiodi', .5, 6, 14]],
  castello_armi: [['frecce', .7, 5, 10], ['dardi', .6, 4, 8], ['arco', .3, 1, 1], ['lancia', .4, 1, 1], ['coltello', .4, 1, 1], ['ascia', .3, 1, 1]],
  castello_erbe: [['erbe_med', .9, 1, 3], ['alcol', .5, 1, 1], ['bende', .5, 1, 2], ['bottiglia', .6, 1, 2], ['disinfettante', .4, 1, 1]],
  castello_materiali: [['asse', .7, 3, 7], ['chiodi', .7, 10, 20], ['mattoni', .5, 3, 6], ['legno', .7, 2, 4], ['cemento', .25, 1, 1], ['vetro', .4, 1, 3]],
  castello_scrivania: [['carta', .7, 1, 4], ['lampadina', .3, 1, 1], ['bussola', .2, 1, 1], ['fiammiferi', .5, 1, 2], ['oro', .2, 1, 1]],
  castello_bagno: [['bende', .5, 1, 2], ['disinfettante', .4, 1, 1], ['antidolorifici', .4, 1, 2], ['stoffa', .5, 1, 2]],
  // il Faro dell'isola di Pescarenico: gli attrezzi dell'ultimo giardiniere, e quello che serviva a cominciare i lavori
  faro_materiali: [['asse', 1, 6, 9], ['mattoni', 1, 4, 6], ['chiodi', 1, 12, 20], ['cemento', .6, 1, 1], ['plastica', 1, 1, 2]],
  faro_scaffale: [['corda', .9, 1, 2], ['vetro', .8, 2, 3], ['viti', .8, 4, 8], ['vino', .8, 1, 3], ['bottiglia', .8, 1, 3], ['semi', .7, 1, 2], ['tubo', .6, 1, 1]],
  faro_attrezzi: [['pala', 1, 1, 1], ['martello', 1, 1, 1], ['sega', 1, 1, 1], ['chiave_inglese', 1, 1, 1], ['cacciavite', 1, 1, 1], ['chiodi', 1, 10, 20]],
  faro_minuteria: [['viti', 1, 6, 12], ['chiodi', 1, 10, 18], ['cavi', .7, 1, 2], ['nastro', .5, 1, 1], ['filtro', .4, 1, 1]],
  faro_armadio: [['guanti', .8, 1, 1], ['stoffa', 1, 2, 4], ['coperta', .6, 1, 1], ['corda', .8, 1, 2]],
  faro_scrivania: [['lampada', .6, 1, 1], ['fiammiferi', .8, 1, 2], ['coperta', .6, 1, 1], ['carte_gioco', .4, 1, 1], ['lampadina', .4, 1, 1]],
  barcone_armadio: [['coperta', .9, 1, 2], ['giacca', .5, 1, 1], ['stoffa', .5, 1, 3], ['corda', .35, 1, 1], ['poncho', .3, 1, 1]],
  barcone_cassetto: [['batteria', .5, 1, 4], ['torcia', .3, 1, 1], ['fiammiferi', .4, 1, 2], ['carte_gioco', .3, 1, 1], ['mappa_carta', .2, 1, 1], ['antidolorifici', .3, 1, 1], ['coltello', .3, 1, 1]],
  barcone_cambusa: [['fagioli', .7, 1, 3], ['tonno', .7, 1, 3], ['pasta', .7, 1, 3], ['biscotti', .5, 1, 2], ['cioccolato', .4, 1, 2], ['vino', .4, 1, 2], ['bottiglia', .6, 1, 3]],
  barcone_frigo: [['carne_salata', .6, 1, 2], ['cioccolato', .5, 1, 1], ['mela', .6, 1, 3], ['acqua', .6, 1, 2]],
  barcone_stiva: [['gasolio', .6, 4, 10], ['corda', .6, 1, 2], ['fieno', .7, 2, 4], ['plastica', .5, 1, 1], ['canna_pesca', .5, 1, 1], ['lenza', .6, 1, 3], ['ami', .6, 2, 6], ['guadino', .3, 1, 1], ['pannello', .2, 1, 1]],
  barcone_attrezzi: [['chiave_inglese', .8, 1, 1], ['rottame', .8, 1, 2], ['nastro', .6, 1, 2], ['tubo', .7, 1, 1], ['viti', .5, 3, 8]],
});
LOOT.cassa_auto.push(['catene', .08, 1, 1]); LOOT.brico.push(['catene', .15, 1, 1]);
if (LOOT.agrario) LOOT.agrario.push(['gasolio', .35, 3, 10]);
// ---------- barche ----------
Object.assign(ITEMS, {
  pagaia: { n: 'Pagaia', cat: 'attrezzo', w: 1.1, d: 'Per kayak, canoe, gommoni e zattere. Senza, si va avanti con le mani: lentissimi.' },
  remi: { n: 'Coppia di remi', cat: 'attrezzo', w: 4, d: 'Per le barche a remi, le Lucie e le lance col motore spento.' },
});
STRUCTS.zattera = { n: 'Zattera', d: 'Tronchi legati con la corda. Lenta, ma attraversa fiumi e laghi con te e il cane. Si costruisce sulla riva.' };
RECIPES.push(
  { struct: 'zattera', in: { legno: 6, corda: 4 }, tools: ['ascia'], cat: 'Strutture' },
  { out: { pagaia: 1 }, in: { asse: 1, ramo: 1, chiodi: 3 }, tools: ['coltello'], cat: 'Attrezzi', label: 'Pagaia di fortuna' },
  { out: { remi: 1 }, in: { asse: 3, chiodi: 6 }, tools: ['sega', 'coltello'], cat: 'Attrezzi', label: 'Coppia di remi' });
// ---------- strumenti musicali: per passare il tempo suonando (melodie e suono in strumenti.js) ----------
Object.assign(ITEMS, {
  chitarra: { n: 'Chitarra classica', cat: 'varie', w: 1.6, d: 'Corde di nylon, qualche graffio, ancora intonata. Suonala quando devi aspettare: il tempo passa e ti stanchi meno. A tracolla, se non hai altro di ingombrante.' },
  armonica: { n: 'Armonica a bocca', cat: 'varie', w: 0.1, d: 'Sta in tasca e si suona ovunque, anche in sella. Si sente più lontano della chitarra.' },
});
for (const [t, m, p] of [['armadio', 'chitarra', .05], ['sacrestia', 'chitarra', .25], ['rifugio_armadio', 'chitarra', .3], ['baita', 'chitarra', .06], ['cassa_auto', 'chitarra', .02],
  ['cassetto', 'armonica', .03], ['scrivania', 'armonica', .03], ['rifugio_cassetto', 'armonica', .25], ['baita', 'armonica', .12], ['bivacco', 'armonica', .12], ['posta', 'armonica', .04]])
  LOOT[t].push([m, p, 1, 1]);
// ---------- lo stereo a pile e le musicassette (stereo.js): dove si trovano lo dice TROVA, vedi lootFor in game.js ----------
ITEMS.stereo = { n: 'Stereo portatile anni 90', cat: 'varie', w: 2.6, d: `Due casse, il manico, lo sportello della cassetta. Niente chip: l'impulso non gli ha fatto nulla. Va con ${PILE} batterie, per ${PILE_ORE} ore.` };
for (const [k, c] of Object.entries(CASSETTE)) ITEMS[k] = { n: c.n, cat: 'varie', w: 0.05, d: c.chi ? `Lato A: «${c.lati[0].n}». Lato B: «${c.lati[1].n}». Serve uno stereo.` : 'Qualcuno registrava le canzoni dalla radio, col dito sul tasto. Serve uno stereo (e internet: suona vere radio web).' };
// ---------- carte da gioco: il solitario (solitario.js); nei bar vedi game.js ----------
ITEMS.carte_gioco = { n: 'Mazzo di carte', cat: 'varie', w: 0.1, d: 'Cinquantadue carte da ramino, consumate agli angoli, e ci sono tutte. Un solitario fa passare il tempo e rilassa, senza fare rumore.' };
for (const [t, p] of [['cassetto', .08], ['scrivania', .04], ['sacrestia', .12], ['cassa_auto', .04], ['posta', .05], ['rifugio', .3], ['rifugio_cassetto', .4], ['baita', .2], ['bivacco', .25]]) LOOT[t].push(['carte_gioco', p, 1, 1]);
// il binocolo: di cacciatori, escursionisti e guardie, non solo nei negozi
for (const [t, p] of [['baita', .2], ['bivacco', .12], ['rifugio_armadio', .25], ['cassa_auto', .03]]) LOOT[t].push(['binocolo', p, 1, 1]);
LOOT.sport.push(['pagaia', .18, 1, 1]); LOOT.brico.push(['pagaia', .04, 1, 1]); LOOT.attrezzi.push(['remi', .03, 1, 1], ['pagaia', .04, 1, 1]);
// ---------- trappole: la scheda «Trappole» di Crea (numeri, effetti e disegno in trappole.js; logica in game.js) ----------
// Come le altre ricette del gioco sono volutamente astratte. Le armi montate su una trappola si riprendono smontandola.
Object.assign(STRUCTS, {
  laccio: { n: 'Laccio', d: 'Un cappio di corda legato a un ramo, lungo i passaggi della selvaggina. La trappola più semplice. All\'aperto, meglio nei boschi e nei prati.' },
  pietra: { n: 'Pietra a caduta', d: 'Un masso in bilico su tre rametti incastrati: solo legno e sassi, niente corda. Per la piccola selvaggina.' },
  nassa: { n: 'Nassa da pesca', d: 'Un cesto a imbuto di rami intrecciati: il pesce entra e non esce. Va messa sulla riva, accanto all\'acqua.' },
  gabbia: { n: 'Gabbia di rete', d: 'Prende viva la selvaggina, e anche i cani randagi, senza ferirli: chiusi lì dentro li puoi nutrire e calmare.' },
  cappio: { n: 'Cappio a strappo', d: 'Un ramo piegato e una corda robusta: solleva chi ci mette il piede e lo tiene fermo per un po\'. Uomini, cani, lupi, volpi e caprioli. Non un orso.' },
  frusta: { n: 'Ramo a frusta con le punte', d: 'Un ramo piegato e trattenuto da una corda, con delle punte ricavate da un altro ramo. Inciampi nella corda, il ramo scatta e colpisce. Danno 26-40.' },
  frusta_lama: { n: 'Ramo a frusta col pugnale', d: 'Come quello con le punte, ma in cima c\'è legato un coltello: molto più letale. Danno 48-68. Smontandola il coltello torna tuo.' },
  fossa: { n: 'Fossa con i pali', d: 'Una buca coperta di rami e foglie, con i pali appuntiti sul fondo. Ferisce e trattiene chiunque, anche un orso. Solo su terreno da scavare.' },
  tagliola: { n: 'Tagliola di ferro', d: 'Due ganasce di ferro a molla. Ferisce, trattiene a lungo e lascia zoppo chi ci mette il piede.' },
  chiodi: { n: 'Tavola chiodata', d: 'Assi piene di chiodi con le punte in su. Ferisce e azzoppa; resta sempre pronta. Funziona anche in casa, dietro la porta.' },
  rete_strappo: { n: 'Rete a strappo', d: 'Una rete che si chiude addosso a uomini e cani e li tiene fermi senza ferirli. Un uomo nella rete, se sei armato, di solito si arrende.' },
  filo_barattoli: { n: 'Filo con i barattoli', d: 'Un filo teso a un palmo da terra con dei barattoli appesi: se qualcuno ci inciampa lo senti e sai da che parte arriva. Davanti alla porta di casa ti dà tempo quando provano a entrare.' },
  allarme_filo: { n: 'Allarme a filo', light: 9, d: 'Filo, sirena e faretto: suona, illumina chi arriva e spaventa animali e gente poco decisa. Resta sempre pronto.' },
  filo_arco: { n: 'Arco a filo', d: 'Un arco teso su un cavalletto: chi tocca il filo si prende una freccia. Silenzioso. Danno 30-42.' },
  filo_balestra: { n: 'Balestra a filo', d: 'Una balestra carica puntata sul passaggio. Silenziosa e potente. Danno 45-62.' },
  filo_pistola: { n: 'Pistola a filo', d: 'Una pistola fissata a un cavalletto, il filo legato al grilletto: 3 colpi, uno per volta. Lo sparo si sente. Danno 35-50.' },
  filo_fucile: { n: 'Fucile da caccia a filo', d: 'La doppietta puntata sul passaggio: 2 colpi, devastanti. Lo sparo si sente. Danno 65-90.' },
  filo_pompa: { n: 'Fucile a pompa a filo', d: 'Un fucile a pompa sul cavalletto, con un rinvio che lo ricarica: 4 colpi. Lo sparo si sente. Danno 68-95.' },
  filo_carabina: { n: 'Carabina a filo', d: 'Una carabina sul cavalletto: 3 colpi precisi. Lo sparo si sente. Danno 60-80.' },
  filo_molotov: { n: 'Molotov a filo', d: 'Il filo fa cadere la bottiglia incendiaria: una vampata di 2 metri. Si usa una volta sola.' },
  filo_granata: { n: 'Bomba a mano a filo', d: 'Il filo sfila la sicura: investe tutti entro 3 metri e mezzo. Si usa una volta sola, si sente a chilometri.' },
  filo_carica: { n: 'Carica esplosiva a filo', d: 'La più potente: investe tutti entro 4 metri. Si usa una volta sola, si sente a chilometri.' },
});
{
  const T = (grp, struct, inn, o = {}) => RECIPES.push({ struct, in: inn, cat: 'Trappole', grp, ...o }), legato = ['trappole', 1], fine = ['trappole', 2];
  T(0, 'laccio', { ramo: 1, corda: 1 });
  T(0, 'pietra', { ramo: 3, sasso: 3 });
  T(0, 'trappola', { ramo: 4, corda: 2 }, { tools: ['coltello'] });
  T(0, 'nassa', { ramo: 6, corda: 1 }, { tools: ['coltello'] });
  T(0, 'gabbia', { rete: 1, ramo: 3, corda: 1 }, { tools: ['coltello'] });
  T(1, 'cappio', { ramo: 3, corda: 2 }, { tools: ['coltello'] });
  T(1, 'frusta', { ramo: 3, corda: 1 }, { tools: ['coltello'] });
  T(1, 'frusta_lama', { ramo: 2, corda: 2, coltello: 1 });
  T(1, 'fossa', { ramo: 10 }, { tools: ['pala', 'coltello'], skill: legato });
  T(1, 'chiodi', { asse: 2, chiodi: 12 }, { tools: ['martello'] });
  T(1, 'rete_strappo', { rete: 1, corda: 3, ramo: 2, sasso: 2 }, { tools: ['coltello'], skill: legato });
  T(1, 'tagliola', { rottame: 4, viti: 4 }, { tools: ['martello', 'chiave_inglese'], skill: legato });
  T(2, 'filo_barattoli', { corda: 1, rottame: 1, ramo: 2 });
  T(2, 'allarme_filo', { innesco: 1, corda: 1, batteria: 2, lampada: 1 }, { tools: ['cacciavite'] });
  T(3, 'filo_arco', { arco: 1, frecce: 1, corda: 1, ramo: 3 }, { skill: legato });
  T(3, 'filo_balestra', { balestra: 1, dardi: 1, corda: 1, ramo: 3 }, { skill: legato });
  T(3, 'filo_pistola', { pistola: 1, mun9: 3, corda: 1, ramo: 3 }, { skill: fine });
  T(3, 'filo_fucile', { fucile: 1, cartucce: 2, corda: 1, ramo: 3 }, { skill: fine });
  T(3, 'filo_carabina', { carabina: 1, mun_carabina: 3, corda: 1, ramo: 3 }, { skill: fine });
  T(3, 'filo_pompa', { pompa: 1, cartucce: 4, corda: 2, ramo: 3 }, { skill: fine });
  T(3, 'filo_molotov', { molotov: 1, corda: 1, ramo: 1 }, { skill: legato });
  T(3, 'filo_granata', { granata: 1, corda: 1, ramo: 1 }, { skill: fine });
  T(3, 'filo_carica', { carica: 1, corda: 1, ramo: 1 }, { skill: ['trappole', 3] });
}
RECIPES.push({ out: { corda: 1 }, in: { ramo: 4 }, tools: ['coltello'], cat: 'Materiali', label: 'Corda di corteccia intrecciata' });
// ---------- impulso elettromagnetico ----------
// Gli ordigni speciali esplosi in quota hanno bruciato ogni chip entro EMP_KM dai punti colpiti.
// Quello che trovi lì dentro è fuori uso, a meno che non fosse schermato (bunker, la scatola di latta di casa tua).
export const EMP_KM = 40;
export const CHIP = ['drone', 'geiger', 'powerbank', 'walkie', 'radio', 'lampada', 'inverter', 'centralina'];
for (const id of CHIP) {
  const it = ITEMS[id];
  ITEMS[id + '_bruciato'] = { n: it.n + ' (bruciato)', cat: 'risorsa', w: it.w, v: it.v, fried: id,
    d: 'Fulminato dall\'impulso elettromagnetico: non si accende più. Smontato, ne ricavi un po\' di cavi.' };
  RECIPES.push({ out: { cavi: 1 }, in: { [id + '_bruciato']: 1 }, cat: 'Materiali', label: `Smonta: ${it.n.toLowerCase()} bruciato (cavi)` });
}
// ---------- il centro di accoglienza: equipaggiamenti speciali e militari abbandonati dall'esercito ----------
// Si trovano solo lì. Le casse militari sono schermate: l'elettronica che c'è dentro funziona ancora.
Object.assign(ITEMS, {
  fucile_ass: { n: 'Fucile d\'assalto', cat: 'difesa', w: 3.5, d: 'In dotazione all\'esercito: spara in fretta e arriva a 70 m (100 con l\'ottica). Usa munizioni 5,56. Rumorosissimo.' },
  mun556: { n: 'Munizioni 5,56 mm', cat: 'difesa', w: 0, d: 'Per il fucile d\'assalto.' },
  granata: { n: 'Bomba a mano', cat: 'difesa', w: 0.45, d: 'Si lancia fino a 12 m: investe tutti quelli vicini al punto in cui cade. Si sente a chilometri.' },
  fumogeno: { n: 'Granata fumogena', cat: 'difesa', w: 0.5, d: 'Una cortina di fumo: chi ti insegue ti perde. In combattimento rende molto più facile fuggire e più difficile colpirti.' },
  visore: { n: 'Visore notturno', cat: 'attrezzo', w: 0.6, d: 'Vedi al buio senza accendere luci, e puoi mirare di notte fino a 60 m. Si accende da qui o con Maiusc+T.' },
  giubbotto_tattico: { n: 'Giubbotto tattico con piastre', cat: 'vestito', w: 7, armor: 0.5, warm: 6, wear: true, d: 'Piastre balistiche militari: ferma quasi tutto, ma pesa.' },
  elmetto_bal: { n: 'Elmetto balistico', cat: 'vestito', w: 1.4, armor: 0.2, warm: 2, wear: true, d: 'In kevlar, dell\'esercito.' },
  mimetica: { n: 'Tuta mimetica', cat: 'vestito', w: 1.6, warm: 12, wear: true, d: 'Giacca e pantaloni militari imbottiti: all\'aperto ti notano da più vicino.' },
  maschera_nbc: { n: 'Maschera NBC militare', cat: 'vestito', w: 0.8, prot: 0.45, wear: true, d: 'A pieno facciale con filtro militare: contro la ricaduta è meglio di una maschera antigas.' },
  tuta_nbc: { n: 'Tuta NBC militare', cat: 'vestito', w: 2.2, prot: 0.45, warm: 10, wear: true, d: 'Strato di carbone attivo contro la contaminazione. Impermeabile: protegge anche sotto la pioggia radioattiva.' },
});
Object.assign(LOOT, {
  centro_armi: [['mun556', .5, 10, 30], ['mun9', .4, 8, 24], ['elmetto_bal', .2, 1, 1], ['mimetica', .35, 1, 1], ['guanti', .3, 1, 1], ['coltello', .25, 1, 1], ['scarponi', .2, 1, 1]],
  centro_casse: [['razione', .6, 1, 4], ['mun556', .25, 10, 25], ['maschera_nbc', .15, 1, 1], ['tuta_nbc', .1, 1, 1], ['fumogeno', .15, 1, 1], ['mimetica', .2, 1, 1], ['coperta', .4, 1, 3], ['corda', .3, 1, 2], ['sacco_sabbia', .3, 1, 3], ['filo_spinato', .3, 1, 2], ['tanica', .2, 1, 1], ['acqua', .4, 2, 5]],
  centro_medico: [['bende', .7, 2, 6], ['disinfettante', .6, 1, 3], ['kit_medico', .35, 1, 1], ['morfina', .25, 1, 2], ['antibiotici', .35, 1, 3], ['ioduro', .5, 1, 4], ['blu_prussia', .25, 1, 2], ['flebo', .3, 1, 2], ['siringhe', .4, 2, 6]],
  centro_scorte: [['coperta', .6, 1, 3], ['stoffa', .5, 1, 4], ['giacca', .15, 1, 1], ['berretto', .25, 1, 2], ['guanti', .25, 1, 1], ['acqua', .5, 1, 4], ['cracker', .4, 1, 3], ['fagioli', .4, 1, 3], ['foto', .2, 1, 1]],
  centro_tecnico: [['batteria', .6, 2, 8], ['walkie', .3, 1, 1], ['torcia', .3, 1, 1], ['cavi', .5, 1, 4], ['nastro', .4, 1, 2], ['chiave_inglese', .25, 1, 1], ['powerbank', .2, 1, 1]],
  centro_ufficio: [['carta', .7, 1, 4], ['batteria', .25, 1, 4], ['torcia', .2, 1, 1], ['sigarette', .15, 1, 1]],
  centro_camion: [['razione', .6, 1, 3], ['mun556', .4, 10, 30], ['benzina', .4, 1, 4], ['tanica', .4, 1, 1], ['fumogeno', .25, 1, 1], ['coperta', .4, 1, 2], ['corda', .4, 1, 2], ['kit_medico', .25, 1, 1], ['pala', .3, 1, 1], ['elmetto_bal', .2, 1, 1]],
});
BUILDINGS.centro = { n: 'Centro di accoglienza', d: 'Il capannone della protezione civile sulle colline, con l\'infermeria, i registri e il deposito dell\'esercito dietro una porta chiusa a chiave. Fuori, tende militari, casse, camion abbandonati e i morti della notte del giorno zero attorno al cancello. Ce n\'è uno solo, lungo la pista della famiglia.', sh: 0.4, roof: '#8b8f93', dims: [22, 22, 10, 10, 0], floor: 'CONC', layout: 'rooms',
  loot: { armadio: ['centro_armi', 'Armadietto militare'], bancale: ['centro_casse', 'Cassa militare'], farmacia: ['centro_medico', 'Scaffale dell\'infermeria'], bagno: ['centro_medico', 'Armadietto dei medicinali'], scaffale: ['centro_scorte', 'Scaffale delle scorte'], attrezzi: ['centro_tecnico', 'Banco radio'], scrivania: ['centro_ufficio', 'Scrivania'], cassetto: ['centro_ufficio', 'Schedario'] } };
// quello che nel capannone c'è di sicuro, diviso fra i contenitori (gli armadietti sono nel deposito chiuso a chiave)
export const CENTRO_STOCK = {
  armadio: [{ fucile_ass: 1, mun556: 60 }, { giubbotto_tattico: 1, elmetto_bal: 1 }, { visore: 1, batteria: 4 }, { granata: 3, fumogeno: 1 }, { pistola: 1, mun9: 30, ottica: 1 }],
  bancale: [{ razione: 6 }, { tuta_nbc: 1, maschera_nbc: 1 }, { mimetica: 1, fumogeno: 2 }, { geiger: 1, ioduro: 2 }, { sacco_pelo: 1, acqua: 6 }, { binocolo: 1, walkie: 1 }],
};
// ---------- gli hangar degli idrovolanti e le rimesse dei campi volo (volo.js) ----------
Object.assign(LOOT, {
  hangar_casse: [['corda', .5, 1, 3], ['plastica', .5, 1, 3], ['benzina', .5, 1, 4], ['tanica', .4, 1, 2], ['stoffa', .5, 1, 4], ['rottame', .4, 1, 3]],
  hangar_banco: [['chiave_inglese', .5, 1, 1], ['cacciavite', .5, 1, 2], ['nastro', .6, 1, 2], ['cavi', .4, 1, 2], ['rottame', .5, 1, 3], ['tubo', .5, 1, 1], ['batteria', .3, 1, 2], ['candela', .2, 1, 2]].filter(r => ITEMS[r[0]]),
  hangar_scaffale: [['nastro', .4, 1, 2], ['plastica', .4, 1, 2], ['bottiglia', .4, 1, 2], ['corda', .3, 1, 2], ['coperta', .25, 1, 1], ['torcia', .2, 1, 1], ['guanti', .2, 1, 1]].filter(r => ITEMS[r[0]]),
  hangar_ufficio: [['mappa_carta', .5, 1, 1], ['caffe', .3, 1, 2], ['cioccolato', .25, 1, 1], ['batteria', .3, 1, 2], ['denaro', .2, 1, 1], ['fiammiferi', .3, 1, 1], ['kit_medico', .15, 1, 1]].filter(r => ITEMS[r[0]]),
});
BUILDINGS.hangar = { n: 'Hangar', d: 'Il ricovero degli idrovolanti, sulla riva, con lo scivolo che scende nell\'acqua. Ce n\'è uno a Como, uno a Lecco e uno a Novate Mezzola; nei pochissimi campi volo c\'è una rimessa più piccola, con un deltaplano a motore accanto alla pista. In cima al lago tre hangar danno su una pista asfaltata, con gli aerei abbandonati.', sh: 0.65, roof: '#8f999d', dims: [20, 22, 15, 17, 0], floor: 'CONC', layout: 'rooms',
  loot: { bancale: ['hangar_casse', 'Bancale'], attrezzi: ['hangar_banco', 'Banco del meccanico'], scaffale: ['hangar_scaffale', 'Scaffale dei ricambi'], scrivania: ['hangar_ufficio', 'Scrivania'], cassetto: ['hangar_ufficio', 'Cassettiera'], armadio: ['armadio', 'Armadietto del pilota'] } };
// quello che c'è di sicuro: la benzina per l'aereo e il manuale
export const HANGAR_STOCK = {
  bancale: [{ benzina: 24, tanica: 1 }, { benzina: 8, tubo: 1 }], cassetto: [{ manuale_volo: 1 }], armadio: [{ coperta: 1, binocolo: 1 }], scaffale: [{ nastro: 2, plastica: 2 }],
};
// ---------- la corrente: generatori, pannelli portatili, batterie e quello che ci si attacca (energia.js) ----------
Object.assign(ITEMS, {
  generatore_p: { n: 'Generatore portatile', cat: 'attrezzo', w: 21, d: 'A benzina, 2000 watt, avviamento a strappo: niente elettronica, l\'impulso non gli ha fatto nulla. Va tenuto all\'aperto: i gas di scarico uccidono. Si sente da lontano.' },
  pannello_p: { n: 'Pannello solare portatile', cat: 'attrezzo', w: 4.5, d: 'Pieghevole, da campeggio, 100 watt col sole pieno. Silenzioso e non consuma niente: rarissimo. Si apre all\'aperto e si collega a una batteria da accumulo.' },
  accumulo: { n: 'Batteria da accumulo', cat: 'attrezzo', w: 13, d: 'Un chilowattora in una cassetta di metallo con le prese. Si carica con i pannelli o col generatore e dà corrente quando serve.' },
  lampadina: { n: 'Lampadine e portalampada', cat: 'risorsa', w: 0.15, d: 'Vecchie lampadine a filamento, con attacco e portalampada. Con un po\' di cavo diventano un impianto luci.' },
  stufetta: { n: 'Stufetta elettrica', cat: 'attrezzo', w: 2.5, d: 'Una resistenza e una griglia. Scalda senza fumo, ma beve 700 watt: con il generatore va, una batteria la svuota in poco più di un\'ora.' },
  piastra: { n: 'Piastra elettrica', cat: 'attrezzo', w: 2.2, d: 'Due piastre in ghisa. Collegata alla corrente, cucina e bolle come il fuoco, senza fumo e senza legna.' },
  cb: { n: 'Baracchino CB a valvole', cat: 'attrezzo', w: 6, d: 'Una radio ricetrasmittente da camionisti, così vecchia da non avere un chip. Con la corrente senti chi parla nella zona.' },
});
STRUCTS.generatore.d = 'Un motore, una dinamo e tanta pazienza: 1000 watt a benzina. Va tenuto all\'aperto, fa rumore.'; STRUCTS.generatore.n = 'Generatore fatto in casa';
STRUCTS.solare.d = 'Pannello da tetto, inverter e batteria d\'auto su un telaio: 150 watt col sole pieno. Si monta all\'aperto.';
Object.assign(STRUCTS, {
  generatore_p: { n: 'Generatore portatile', d: 'A benzina, 2000 watt. Va tenuto all\'aperto: i gas di scarico uccidono.' },
  pannello_p: { n: 'Pannello solare portatile', d: '100 watt col sole pieno, molto meno con le nuvole. Tienilo pulito da cenere e neve.' },
  accumulo: { n: 'Batteria da accumulo', d: 'Tiene da parte 1000 wattora: carica di giorno, corrente di notte.' },
  accu_auto: { n: 'Batteria d\'auto collegata', d: 'Un accumulo di fortuna: 400 wattora, e non regge apparecchi pesanti.' },
  luci: { n: 'Lampade elettriche', light: 9, d: 'Luce stabile attorno al punto in cui le metti, dentro o fuori. 20 watt.' },
  stufetta: { n: 'Stufetta elettrica', heat: 16, light: 1.5, d: 'Scalda chi le sta vicino, senza fumo e senza legna. 700 watt.' },
  piastra: { n: 'Piastra elettrica', d: 'Cucini e bolli l\'acqua senza fuoco: 150 wattora a pentola.' },
  pompa: { n: 'Pompa dell\'acqua', d: 'Pesca dalla falda e filtra: un litro ogni 10 minuti, fino a 20. L\'acqua va solo bollita. Va messa all\'aperto, sulla terra. 300 watt.' },
  cb: { n: 'Baracchino CB', d: 'Ascolti chi trasmette nella zona: una volta al giorno può uscirne una notizia. 15 watt.' },
  allarme: { n: 'Allarme alla porta', d: 'Un contatto sulla porta e una sirena: se qualcuno forza l\'ingresso ti sveglia subito, e spesso scappano. 5 watt.' },
});
{ const E = 'Elettricità'; for (const r of RECIPES) if (r.struct === 'generatore' || r.struct === 'solare') r.cat = E;
  RECIPES.push(
    { struct: 'generatore_p', in: { generatore_p: 1, cavi: 1 }, cat: E, label: 'Piazza il generatore portatile' },
    { struct: 'pannello_p', in: { pannello_p: 1, cavi: 1 }, cat: E, label: 'Apri il pannello solare portatile' },
    { struct: 'accumulo', in: { accumulo: 1 }, cat: E, label: 'Piazza la batteria da accumulo' },
    { struct: 'accu_auto', in: { batt_auto: 1, cavi: 1 }, cat: E, label: 'Usa una batteria d\'auto come accumulo' },
    { struct: 'luci', in: { lampadina: 2, cavi: 1 }, cat: E },
    { struct: 'stufetta', in: { stufetta: 1 }, cat: E, label: 'Piazza la stufetta elettrica' },
    { struct: 'piastra', in: { piastra: 1 }, cat: E, label: 'Piazza la piastra elettrica' },
    { struct: 'pompa', in: { motore: 1, tubo: 2, filtro: 1, cavi: 1 }, tools: ['chiave_inglese'], cat: E },
    { struct: 'cb', in: { cb: 1 }, cat: E, label: 'Piazza il baracchino CB' },
    { struct: 'allarme', in: { motore: 1, rottame: 1, cavi: 2 }, tools: ['cacciavite'], cat: E }); }
// dove si trovano. Il pannello portatile è fra le cose più rare del gioco
for (const [t, k, p, a = 1, b = 1] of [
  ['cantiere', 'generatore_p', .07], ['agrario', 'generatore_p', .06], ['officina', 'generatore_p', .05], ['brico_bancale', 'generatore_p', .06], ['pompieri', 'generatore_p', .1], ['attrezzi', 'generatore_p', .02],
  ['sport', 'pannello_p', .008], ['elettronica', 'pannello_p', .012], ['bivacco', 'pannello_p', .04], ['rifugio_armadio', 'pannello_p', .05], ['centro_tecnico', 'pannello_p', .06],
  ['elettronica', 'accumulo', .025], ['officina', 'accumulo', .015], ['centro_tecnico', 'accumulo', .12], ['rifugio_armadio', 'accumulo', .06], ['baita', 'accumulo', .02], ['pompieri', 'accumulo', .03],
  ['cassetto', 'lampadina', .07, 1, 2], ['brico', 'lampadina', .3, 1, 4], ['elettronica', 'lampadina', .4, 1, 4], ['attrezzi', 'lampadina', .1, 1, 2], ['supermercato_extra', 'lampadina', .12, 1, 3],
  ['armadio', 'stufetta', .035], ['elettronica', 'stufetta', .15], ['brico', 'stufetta', .06], ['sacrestia', 'stufetta', .1], ['centro_scorte', 'stufetta', .08],
  ['dispensa', 'piastra', .03], ['elettronica', 'piastra', .14], ['brico', 'piastra', .04],
  ['officina', 'cb', .03], ['elettronica', 'cb', .03], ['attrezzi', 'cb', .015], ['cassa_auto', 'cb', .01]]) LOOT[t].push([k, p, a, b]);
CENTRO_STOCK.bancale.push({ generatore_p: 1, benzina: 4, cavi: 2 }); // il gruppo elettrogeno del centro, ancora nella cassa
// ---------- la radio militare (reti, conversazioni e segnale in radiomil.js) ----------
// Costruita per resistere all'impulso: non è fra i CHIP. Di sicuro ce l'hanno la staffetta sulla provinciale (staffStep in game.js),
// la prima caserma dei carabinieri e il centro di accoglienza; altrove è rara
ITEMS.radio_mil = { n: 'Radio militare', cat: 'attrezzo', w: 3.8, d: 'Una ricetrasmittente da campo dell\'esercito, schermata contro l\'impulso. In cuffia senti i militari parlarsi: convogli, presidi, reparti in quota. Va a pile. Più sei in alto, meglio si sente (Maiusc+R).' };
for (const [t, p] of [['carabinieri_armi', .12], ['carabinieri', .05], ['pompieri', .03], ['rifugio', .06], ['centro_camion', .12], ['centro_tecnico', .2]]) LOOT[t].push(['radio_mil', p, 1, 1]);
CENTRO_STOCK.bancale.find(g => g.binocolo).radio_mil = 1;
// ---------- il rifugio sull'albero (misure, migliorie e disegno in casetta.js) ----------
STRUCTS.casetta = { n: 'Rifugio sull\'albero', d: 'Una piattaforma fra i rami, con la scala che si tira su: lassù non ti raggiunge nessuno. Serve un albero grande, quelli con la chioma il doppio delle altre. Poi si amplia e si migliora.' };
RECIPES.push({ struct: 'casetta', in: { asse: 6, chiodi: 12 }, tools: ['martello'], cat: 'Strutture' });
