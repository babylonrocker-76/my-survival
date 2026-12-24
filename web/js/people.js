// Gli altri sopravvissuti: chi non è stato portato via. Gente onesta chiusa in casa, solitari diffidenti,
// disperati e, dopo il primo giorno, delinquenti nascosti che non vogliono farsi vedere dalle forze dell'ordine.
// Qui ci sono solo dati e testi: la logica sta in game.js.

export const PKIND = {
  onesto: { n: 'Sopravvissuto', hp: 48, speed: 2.6, run: 5.2, sight: 11, flee: 1, keep: 4 },
  diffidente: { n: 'Sopravvissuto', hp: 60, speed: 2.8, run: 5.4, sight: 13, flee: .45, keep: 5 },
  disperato: { n: 'Sopravvissuto', hp: 38, speed: 2.4, run: 4.8, sight: 10, flee: .6, keep: 2.5 },
  delinquente: { n: 'Sopravvissuto', hp: 66, speed: 3, run: 5.7, sight: 13, flee: .25, keep: 3, dmg: [7, 14], cb: { hit: .62, dodge: .12, armor: .05 } },
};

const NM = ['Marco', 'Luca', 'Giorgio', 'Davide', 'Paolo', 'Stefano', 'Andrea', 'Franco', 'Enzo', 'Sergio', 'Mattia', 'Ivan', 'Bruno', 'Walter', 'Diego', 'Renato', 'Claudio', 'Simone'];
const NF = ['Giulia', 'Anna', 'Elena', 'Marta', 'Paola', 'Silvia', 'Rita', 'Laura', 'Franca', 'Sara', 'Irene', 'Luisa', 'Chiara', 'Teresa', 'Monica', 'Valentina'];
const NK = ['Tommaso', 'Sofia', 'Leo', 'Emma', 'Pietro', 'Alice', 'Nicolò', 'Greta'];
const pick = (R, a) => a[R() * a.length | 0];

// chi sono: un ruolo e una storia breve, raccontata quando parli con loro
const ROLES = {
  onesto: [
    ['pensionato', 'Faceva il ferroviere. Quando sono passati i carabinieri si è nascosto in cantina: «A ottant\'anni non mi portano da nessuna parte.»'],
    ['madre', 'Ha due figli piccoli. Il marito era al lavoro in città quel pomeriggio: non è mai tornato.'],
    ['impiegato', 'Lavorava in comune. Ha visto le liste dei centri di raccolta, prima che spegnessero tutto.'],
    ['panettiere', 'Ha chiuso il forno e si è barricato in casa. Ha farina per un mese, non di più.'],
    ['insegnante', 'Insegnava alle medie. Tiene un quaderno con i nomi di chi ha visto passare per strada.'],
  ],
  diffidente: [
    ['cacciatore', 'Va a caccia da trent\'anni. Conosce i sentieri e i boschi meglio delle strade.'],
    ['infermiera', 'Lavorava al pronto soccorso. È scappata quando hanno cominciato ad arrivare gli ustionati e i medici se ne andavano.'],
    ['meccanico', 'Ha un\'officina in paese. «Le auto sono morte tutte insieme. Non è un guasto: è stato il lampo.»'],
    ['guardia giurata', 'Faceva la guardia giurata a un magazzino. La pistola l\'ha tenuta.'],
    ['camionista', 'Era in viaggio sull\'autostrada. Ha lasciato il camion e ha camminato per due giorni.'],
  ],
  disperato: [
    ['ferito', 'Era in macchina quando c\'è stato il lampo. Si è ferito uscendo dal parabrezza rotto, e la ferita non guarisce.'],
    ['ragazzo', 'Ha vent\'anni, è solo. I genitori sono stati portati via. Non mangia da tre giorni.'],
    ['senzatetto', 'Viveva già per strada, prima. «Per me non è cambiato niente. Solo che adesso fa più freddo.»'],
    ['padre', 'Ha perso la moglie nella confusione della prima sera. Cerca lei e chiunque abbia del cibo.'],
  ],
  delinquente: [
    ['evaso', 'Racconta che lavorava in un cantiere. Ma ha i tatuaggi del carcere, e il cantiere non lo nomina più.'],
    ['sciacallo', 'Dice di essere qui «di passaggio». La casa è piena di roba che non è sua.'],
    ['spacciatore', 'Parla tanto, sorride troppo. Conosce tutti, e tutti gli devono qualcosa.'],
  ],
};

// indizi sull'indole: si vedono prima di parlarci. Non sempre dicono la verità.
const CLUES = {
  onesto: ['Ha le mani bene in vista, aperte.', 'Ti guarda negli occhi, spaventato più di te.', 'Indossa ancora le pantofole sotto il giaccone.', 'Stringe al petto una borsa come se fosse tutto quello che ha.'],
  diffidente: ['Tiene la distanza e non ti volta mai le spalle.', 'Ha un coltello alla cintura, ma non lo tocca.', 'Ti osserva le mani prima ancora della faccia.', 'Parla poco, e solo dopo averti squadrato.'],
  disperato: ['È magrissimo, le labbra spaccate dal freddo.', 'Zoppica: ha la gamba fasciata con uno straccio sporco.', 'Gli occhi scivolano sul tuo zaino, poi su di te, poi di nuovo sullo zaino.', 'Trema, e non solo per il freddo.'],
  delinquente: ['Ha una mano sempre in tasca.', 'Ti guarda le scarpe e lo zaino, come se li stesse pesando.', 'Un altro, nell\'ombra, non dice niente e non si muove.', 'Sorride troppo, e ti chiama «amico» già alla prima frase.', 'Tiene una spranga appoggiata vicino, a portata di mano.'],
};
// indizi che ingannano: un delinquente può sembrare a posto, un onesto può fare paura
const MISLEAD = {
  delinquente: ['È pulito, ben vestito, parla con gentilezza.', 'Ti offre subito una sigaretta.'],
  onesto: ['Ha un bastone in mano e la voce dura.', 'Ti punta contro una torcia e non abbassa il fascio.'],
};

// cose che hanno con sé, e cose che cercano
const INV = {
  onesto: [['pane', 1, 3], ['fagioli', 1, 2], ['farina', 1, 2], ['acqua', 1, 2], ['biscotti', 1, 2], ['coperta', 1, 1], ['bende', 1, 2], ['vino', 1, 1], ['uova', 2, 4], ['mappa_carta', 1, 1], ['carte_gioco', 1, 1]],
  diffidente: [['cartucce', 2, 6], ['carne_essiccata', 1, 3], ['bende', 1, 3], ['antibiotici', 1, 1], ['disinfettante', 1, 1], ['batteria', 2, 4], ['corda', 1, 1], ['filtro', 1, 1], ['pastiglie', 1, 2], ['chiave_inglese', 1, 1], ['bussola', 1, 1]],
  disperato: [['sigarette', 1, 3], ['denaro', 1, 1], ['foto', 1, 1], ['acqua_sporca', 1, 1], ['accendino', 1, 1], ['oro', 1, 1]],
  delinquente: [['sigarette', 2, 5], ['oro', 1, 3], ['denaro', 1, 2], ['antidolorifici', 1, 2], ['morfina', 1, 1], ['mun9', 4, 10], ['benzina', 1, 2], ['tonno', 1, 3], ['grappa', 1, 1], ['coltello', 1, 1]],
};
const WANTS = {
  onesto: ['acqua', 'acqua_filtrata', 'acqua_bollita', 'bende', 'antibiotici', 'ioduro', 'latte', 'tonno', 'fagioli', 'cioccolato', 'batteria', 'pastiglie'],
  diffidente: ['batteria', 'cartucce', 'mun9', 'antibiotici', 'sigarette', 'benzina', 'ioduro', 'razione', 'carne_cotta', 'filtro'],
  disperato: ['pane', 'cracker', 'biscotti', 'fagioli', 'tonno', 'cioccolato', 'barretta', 'acqua', 'carne_cotta', 'bende', 'antidolorifici', 'mela'],
  delinquente: ['sigarette', 'grappa', 'vino', 'oro', 'mun9', 'cartucce', 'pistola', 'antidolorifici', 'morfina', 'benzina'],
};
// valore di scambio (a occhio, in un mondo dove il denaro non vale più niente)
const V = { acqua: 3, acqua_filtrata: 3, acqua_bollita: 3, acqua_sporca: 1, pane: 2, fagioli: 3, tonno: 3, cracker: 2, biscotti: 2, cioccolato: 3, farina: 2, uova: 2, latte: 3, mela: 1, barretta: 2, razione: 5, carne_cotta: 3, carne_essiccata: 3,
  bende: 3, disinfettante: 3, antibiotici: 8, antidolorifici: 4, morfina: 8, ioduro: 6, pastiglie: 3, filtro: 6, batteria: 3, cartucce: 2, mun9: 2, sigarette: 2, grappa: 3, vino: 2, oro: 2, denaro: 0,
  coperta: 4, corda: 3, chiave_inglese: 3, bussola: 4, mappa_carta: 4, carte_gioco: 2, benzina: 3, coltello: 4, accendino: 2, pistola: 12, foto: 0, chitarra: 5, armonica: 4, generatore_p: 12, pannello_p: 20, accumulo: 14, stufetta: 3, piastra: 3, cb: 5, lampadina: 1 };
export const val = k => V[k] ?? 2;

// ruoli e storie al femminile
const FEM = { madre: true, nonna: true, infermiera: true, padre: false };
const RF = { pensionato: 'pensionata', panettiere: 'panettiera', cacciatore: 'cacciatrice', meccanico: 'meccanica', 'guardia giurata': 'guardia giurata', ferito: 'ferita', ragazzo: 'ragazza', evaso: 'evasa', sciacallo: 'sciacalla', spacciatore: 'spacciatrice', impiegato: 'impiegata' };
const GF = [['Faceva il ferroviere', 'Faceva la capotreno'], ['si è nascosto', 'si è nascosta'], ['si è barricato', 'si è barricata'], ['Si è ferito', 'Si è ferita'], ['è solo', 'è sola'], ['Era in viaggio', 'Era in viaggio'], ['Ha vent\'anni', 'Ha vent\'anni'], ['I genitori sono stati portati via', 'I genitori sono stati portati via'], ['Lavorava in comune', 'Lavorava in comune']];
export function makePerson(R, kind, day, extra = {}) {
  const child = extra.child || false;
  const [role0, story0] = child ? ['bambino', ''] : pick(R, ROLES[kind]);
  const fem = FEM[role0] ?? R() < 0.45;
  const role = fem ? (RF[role0] || role0) : role0, story = fem ? GF.reduce((t, [m, f]) => t.split(m).join(f), story0) : story0;
  const p = { pid: (R() * 1e9) | 0, kind, fem, child, name: child ? pick(R, NK) : pick(R, fem ? NF : NM), role, story, trust: 0, met: 0, inv: {}, wants: [], said: {}, ...extra };
  if (!child) {
    const pool = INV[kind].filter(([, , b]) => b > 0);
    for (let i = 0, n = 2 + (R() * 3 | 0); i < n; i++) { const [k, a, b] = pick(R, pool); p.inv[k] = (p.inv[k] || 0) + a + (R() * (b - a + 1) | 0); }
    const w = WANTS[kind].slice(); for (let i = 0; i < 4 && w.length; i++) p.wants.push(w.splice(R() * w.length | 0, 1)[0]);
    p.clues = [pick(R, CLUES[kind])];
    if (MISLEAD[kind] && R() < 0.35) p.clues.push(pick(R, MISLEAD[kind])); else { const o = CLUES[kind].filter(c => c !== p.clues[0]); p.clues.push(pick(R, o)); }
    p.armed = kind === 'delinquente' ? R() < 0.7 : kind === 'diffidente' ? R() < 0.5 : false;
    p.gun = kind === 'delinquente' ? R() < Math.min(0.5, 0.15 + day * 0.04) : kind === 'diffidente' && role === 'cacciatore' ? true : role === 'guardia giurata';
    p.hostile = kind === 'delinquente' && R() < 0.55; // gli altri fingono: aspettano il momento giusto
    if (kind === 'disperato' && role === 'ferito') p.hurt = true;
  }
  return p;
}

// le case abitate: chi ci vive. La gente onesta resta in famiglia; i delinquenti arrivano dopo il primo giorno
export function household(R, kind, day) {
  const crooks = day >= 1 ? Math.min(0.42, 0.14 + (day - 1) * 0.05) : 0;
  const r = R();
  if (kind === 'capannone' || kind === 'officina' || kind === 'box') return day >= 1 && r < 0.6 ? band(R, day) : [makePerson(R, 'disperato', day)];
  if (r < crooks) return band(R, day);
  if (r < crooks + 0.12) return [makePerson(R, 'disperato', day), ...(R() < 0.3 ? [makePerson(R, 'disperato', day)] : [])];
  if (r < crooks + 0.32) return [makePerson(R, 'diffidente', day)];
  const out = [makePerson(R, 'onesto', day)];
  if (R() < 0.6) out.push(makePerson(R, 'onesto', day, { role: out[0].role === 'madre' ? 'nonna' : 'familiare', story: 'Non parla molto. Lascia parlare l\'altro.' }));
  if (out[0].role === 'madre' || R() < 0.3) for (let i = 1 + (R() < 0.4 ? 1 : 0); i > 0; i--) out.push(makePerson(R, 'onesto', day, { child: true }));
  return out;
}
function band(R, day) { const n = 2 + (R() < 0.35 ? 1 : 0), out = []; for (let i = 0; i < n; i++) out.push(makePerson(R, 'delinquente', day)); return out; }

// che persone vivono qui: solo case, ville, condomini e cascine (e qualche capannone usato come nascondiglio)
export const LIVES = { casa: .13, villa: .12, condominio: .22, cascina: .16, capannone: .07, officina: .05, box: .02 };

// quello che senti avvicinandoti a una casa abitata
export function signOf(h, night) {
  const k = h.find(p => !p.child && !p.dead)?.kind;
  if (!k) return null;
  return {
    onesto: night ? 'Da una finestra filtra la luce tremula di una candela. Qualcuno vive ancora lì dentro.' : 'Dietro le persiane chiuse, un movimento. Poi una voce di bambino, zittita subito.',
    diffidente: 'Una tenda si sposta appena, al piano di sopra. Qualcuno ti sta guardando.',
    disperato: 'Da dentro arriva una tosse che non smette.',
    delinquente: 'Odore di fumo di sigaretta, fresco. E una risata soffocata, dentro. Nessuna luce: non vogliono farsi vedere.',
  }[k];
}

// notizie che girano tra i sopravvissuti
export const NEWS = [
  'Il bunker dello Stato non è l\'unico. Chi aveva soldi se n\'è fatto costruire uno privato, sotto la villa o in montagna: ricchi, industriali, gente importante. Si sono chiusi dentro la sera stessa.',
  'Dicono che in Valtellina ci siano più bunker che chiese: vecchie gallerie militari, rifugi privati scavati nella roccia, porte d\'acciaio nei boschi. Ognuno coi suoi guardiani.',
  'Un mio cliente aveva un rifugio antiatomico sotto il giardino, con la porta blindata e l\'aria filtrata. Non ha aperto a nessuno, nemmeno ai vicini.',
  'I carabinieri non entrano nelle case vuote: cercano gente per strada, soprattutto dopo il tramonto.',
  'L\'acqua del rubinetto è finita il secondo giorno. Quella dei pozzi e dei fossi è piena di cenere: va filtrata e bollita.',
  'La farmacia in piazza l\'hanno svuotata la prima notte. Nelle case private qualcosa si trova ancora, negli armadietti dei bagni.',
  'Lo ioduro di potassio va preso subito, non dopo. Lo diceva la radio prima che smettesse.',
  'Di notte girano i cani. Prima erano di qualcuno, adesso hanno fame.',
  'Dicono che i posti di blocco stanno sulle strade grandi. Per i campi e le stradine non passa nessuno.',
  'Qualcuno ha visto dei razziatori armati, gente organizzata. Vengono dalla città, svuotano un paese alla volta.',
  'La cenere è peggio quando piove: quello che cade dal cielo bagnato è il più pericoloso. Coprirsi, e lavarsi.',
  'Con una radio a manovella, la sera, qualche volta si sente una voce. Leggono nomi.',
  'Le auto vecchie, quelle senza elettronica, qualche volta partono ancora. Le altre sono morte tutte insieme col lampo.',
  'Nelle cascine fuori paese ci sono ancora animali chiusi nelle stalle. Qualcuno li ha liberati, qualcuno li ha mangiati.',
  'Nei capannoni della zona industriale si è nascosta brutta gente. Meglio starci lontani.',
  'I militari si parlano ancora, con radio che l\'impulso non ha toccato. Sulla provinciale, a nord del paese, c\'è un soldato morto con la sua ancora in spalla: di notte si sente parlare da sola. Chi le ascolta sa dove hanno portato la gente.',
];
export const NEWS_RADIO = NEWS[NEWS.length - 1]; // chi l'ha sentita sa dove cercare la radio militare
// le bugie dei delinquenti: servono ad attirarti da qualche parte, o a liberarsi di te
export const LIES = [
  'C\'è un magazzino pieno di roba, dietro la chiesa. Nessuno ci ha ancora messo le mani. Vacci stanotte, da solo, che è più sicuro.',
  'Tua moglie? Sì, forse l\'ho vista. Era diretta verso la zona industriale. Ti accompagno io, se mi dai qualcosa.',
  'I carabinieri danno cibo a chi si presenta al posto di blocco. Basta andarci con le mani alzate.',
];
// la pista della tua famiglia: i pezzi arrivano dai sopravvissuti di cui ti guadagni la fiducia
export const FAMILY = [
  'La sera dell\'attacco i carabinieri sono passati casa per casa. Caricavano la gente sui pullman di linea, in piazza, con l\'elenco in mano.',
  'Quei pullman non sono andati verso la città. Hanno preso la provinciale verso nord, verso le colline, con una camionetta davanti.',
  'Un vigile del fuoco diceva che li hanno portati in un centro di accoglienza della protezione civile, su in collina verso nord: un capannone grande, le tende nel piazzale, i generatori. All\'ingresso scrivono i nomi di tutti su dei registri.',
  'Al centro non restano: dopo qualche giorno li ricaricano sui pullman e li portano ancora più a nord, in Valtellina, sulle montagne sopra Sondrio verso il confine con la Svizzera. Dicono che lassù, da qualche parte, c\'è un bunker antiatomico scavato nella roccia, per le famiglie.',
  'Sui pullman che salivano verso le montagne c\'era una donna con dei ragazzi: somigliavano tanto alla foto che hai nel portafoglio. Stavano bene. Mi hanno chiesto di dirlo a chiunque li cercasse.',
];
// le richieste: in cambio, aiuto e fiducia
export const REQUESTS = [
  { need: ['antibiotici'], who: 'onesto', txt: 'Il bambino ha la febbre alta da due giorni e respira male. Ci servono antibiotici, anche quelli per gli animali andrebbero bene.', alt: ['antibiotici_vet'] },
  { need: ['bende', 'disinfettante'], who: 'disperato', txt: 'Questa ferita puzza, e sta diventando nera. Mi servono bende e disinfettante, o perdo la gamba.' },
  { need: ['acqua'], q: 2, who: 'onesto', txt: 'Abbiamo finito l\'acqua pulita ieri. I bambini bevono quella della grondaia. Due bottiglie: è tutto quello che chiedo.', alt: ['acqua_filtrata', 'acqua_bollita'] },
  { need: ['ioduro'], who: 'onesto', txt: 'Mia madre è anziana, non abbiamo preso niente per le radiazioni. Se trovi dello ioduro di potassio, ti prego.' },
  { need: ['batteria'], q: 2, who: 'diffidente', txt: 'Ho una radio, ma niente batterie. Portamene due e ti dico quello che ho sentito la notte scorsa.' },
  { need: ['cartucce'], q: 4, who: 'diffidente', txt: 'Senza cartucce il fucile è un bastone. Quattro cartucce, e ti porto io dove c\'è da mangiare.' },
];
