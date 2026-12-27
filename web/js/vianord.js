// Il momento in cui si decide di andare a nord: per terra o per acqua? Qui le parole; quando succede e cosa cambia fra gli obiettivi sono in game.js.
// Come il resto della storia non nomina luoghi veri (vedi indizi.js).
const lista = L => `<ul>${L.filter(Boolean).map(t => `<li>${t}</li>`).join('')}</ul>`;

// C: { dentro, sera, fam: la pista della famiglia, bande: lo Stato è crollato, bestie: i nomi degli animali con te (o ''), cavallo, lago: quanto dista la riva, barca: hai già una barca, scelta: 'terra', 'acqua' o '' }
export function riflessione(C) {
  const dove = C.dentro ? 'Ti siedi con la schiena contro il muro e per un momento non fai niente.' : 'Ti fermi, posi lo zaino e per un momento non fai niente.';
  const perche = C.fam >= 4 ? 'I camion con i superstiti sono andati a nord, e a nord l\'aria dovrebbe essere più pulita. Prima o poi bisogna andarci.' : C.fam >= 2 ? 'I pullman sono andati a nord, e a nord l\'aria dovrebbe essere più pulita. Prima o poi bisogna andarci.' : 'In pianura la cenere non smette di cadere. L\'aria pulita, se c\'è ancora, è a nord, fra le montagne. Prima o poi bisogna andarci.';
  const terra = lista([
    'È la via che conosci: strade, sentieri, case dove fermarti e cercare da mangiare.',
    C.fam >= 2 && `È la strada che hanno fatto i ${C.fam >= 4 ? 'camion' : 'pullman'}: qualcuno può averli visti passare.`,
    C.cavallo ? `A cavallo si va veloci, e ${C.bestie} ${C.tanti ? 'vengono' : 'viene'} con te.` : C.bestie && `${C.bestie} ${C.tanti ? 'vengono' : 'viene'} con te, senza problemi.`,
    C.blocco && '<b>Ma</b> la statale lungo il lago è chiusa, e chi la tiene non lascia passare gratis nessuno.',
    C.bande ? '<b>Ma</b> le strade adesso sono delle bande, e chi passa paga. Dovrai girare al largo dai paesi.' : '<b>Ma</b> ci sono i posti di blocco e il coprifuoco: dovrai lasciare l\'asfalto e muoverti di nascosto.',
  ]);
  const acqua = lista([
    `Il lago va dritto verso nord, in mezzo alle montagne. ${C.bande ? 'In mezzo all\'acqua le bande non mettono sbarre.' : 'In mezzo all\'acqua non ci sono posti di blocco.'}`,
    'Chi ti vede dalla riva non può venirti dietro a piedi.',
    `<b>Ma</b> prima bisogna arrivarci: la riva è ${C.lago}.${C.barca ? '' : ' E serve una barca, con una pagaia o dei remi.'}`,
    `${C.bestie ? `Su un kayak ${C.bestie} non ${C.tanti ? 'salgono' : 'sale'}: ci vuole qualcosa di più grande.` : 'Basta un kayak.'} Una volta, al largo, c'erano delle barche da lago enormi, alla boa. Chissà.`,
    'Il freddo e il vento, là in mezzo, non perdonano. Se finisci in acqua hai pochi minuti.',
  ]);
  const tasto = (k, t) => `<button class="${C.scelta === k ? '' : 'pri'}" data-via="${k}">${t}</button>`;
  return `<p>${dove} ${perche}</p><p>${C.scelta ? `Avevi deciso di andare per ${C.scelta}. Ma niente ti obbliga: puoi ancora cambiare idea.` : 'Finora hai pensato solo alla strada. Ma è davvero l\'unico modo?'}</p>
    <div class="cols vie"><section><h4>Per terra</h4>${terra}${tasto('terra', C.scelta === 'terra' ? 'Resto sulla strada' : 'Vado per terra')}</section><section><h4>Per acqua</h4>${acqua}${tasto('acqua', C.scelta === 'acqua' ? 'Resto sull\'acqua' : 'Vado per acqua')}</section></div>
    <div class="row" style="margin-top:12px"><button data-via="">Ci penso ancora</button></div><p class="need">Non è una scelta definitiva: puoi ripensarci dagli obiettivi (L).</p>`;
}
// quello che resta scritto nel diario
export const VIA_DIARIO = {
  terra: 'Ho deciso: vado a nord per terra. È la strada più dura, ma è quella che conosco.',
  acqua: 'Ho deciso: vado a nord per acqua. Sulla strada ci sono troppi occhi. Il lago va dalla parte giusta, e sull\'acqua non ci sono sbarre.',
};

// L'isola sul fiume: un ricordo che diventa un'idea. perche: 'fiume' (sei lì vicino), 'porta' (hanno provato a entrare), 'acqua' (vai per acqua), 'stanco' (troppi giorni a nascondersi)
export const ISOLA_IDEA = {
  testo: perche => `<p>${{
    fiume: 'Guardi verso il fiume, l\'acqua scura e lenta che esce dal lago. L\'hai già visto, questo posto. Eri un ragazzo.',
    porta: 'Ripensi ai colpi sulla porta. Assi, chiodi, chiavistelli: chi vuole entrare, prima o poi entra. Ci vorrebbe un posto dove alla porta non ci arrivano nemmeno.',
    acqua: 'Continui a pensare all\'acqua. Chi sta a riva non può seguirti. Ma allora perché usarla solo per andare via?',
    stanco: 'Sono giorni che ti nascondi in case che non sono tue, con un orecchio sempre alla strada. Ovunque arrivi una strada, arriva anche qualcun altro.' }[perche]}</p>
    <p>E ti torna in mente una cosa. Un\'isola, in mezzo al fiume, appena sotto il lago. La vedevi dalla riva, da ragazzo: alberi giganteschi, una casa sempre chiusa, e <strong>nessun ponte</strong>. Ti chiedevi chi ci vivesse.</p>
    <p>Magari è crollata. Magari ci ha già pensato qualcun altro. Ma intorno ha solo acqua.</p>
    <p class="need">Non ricordi il punto preciso: è una zona da cercare lungo il fiume. La ritrovi fra gli obiettivi (L).</p>
    <div class="row"><button class="pri" id="iVai">Voglio cercarla</button><button id="iDopo">La tengo a mente</button></div>`,
  diario: 'Mi è tornata in mente l\'isola sul fiume, quella che guardavo da ragazzo. Una casa chiusa, nessun ponte. Se è ancora in piedi, lì nessuno arriva a piedi.',
};
