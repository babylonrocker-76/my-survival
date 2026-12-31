// La radio militare: le reti dell'esercito, chi ci parla e quando, e quanto bene si sente da dove sei.
// Le conversazioni sono di due tipi. La PISTA porta alla tua famiglia, un pezzo alla volta e nell'ordine della storia (st.fam):
// quello che ti hanno già raccontato i sopravvissuti non si ripete. Il CONTORNO racconta come vanno le cose ai militari, giorno per giorno.
// Il pannello e il passare del tempo sono in game.js (openMil, listenMil).
import { hash } from './world.js';
import { vere, T_VUOTI } from './bunker.js';

const saLassu = s => !!(s.bk?.noto || s.frattura?.vero) && !s.bk?.partiti; // sa che i suoi li hanno portati fra le montagne

export const PILE = 2, CARICA = 6, ASCOLTO = 30; // due pile bastano per sei ascolti da mezz'ora
export const PAUSA_PISTA = 10 * 60, PAUSA_RETE = 4 * 60; // minuti prima del prossimo pezzo di pista, e prima che una rete torni a parlare
export const RETI = {
  trasporti: { n: 'Rete trasporti', mhz: '34,15', d: 'Autisti, convogli, pullman' },
  presidi: { n: 'Rete presidi', mhz: '41,80', d: 'Comandi, posti di guardia, centri di raccolta' },
  montagna: { n: 'Rete alpina', mhz: '47,25', d: 'Reparti in quota e valichi: si prende bene solo dall\'alto' },
};
// da: il minuto prima del quale non è ancora successo · min: il segnale che serve per capire le parole. I militari chiamano i paesi per settore: quello del giocatore è il dodici
// fam: è il pezzo numero fam della pista (come FAMILY in people.js). diario: quello che ti resta in mano dopo averla ascoltata
export const PISTA = [
  { id: 'fam0', fam: 0, rete: 'trasporti', giorno: 0, min: .3, righe: [
    ['Airone 2', 'Centrale, qui Airone 2. Settore dodici, siamo in piazza, davanti alla chiesa. I carabinieri hanno finito il giro delle case.'],
    ['Centrale', 'Ricevuto. Quanti ne hai?'],
    ['Airone 2', 'Due pullman di linea, pieni. Donne, ragazzi, qualche anziano. L\'elenco dei nomi ce l\'ha il maresciallo.'],
    ['Centrale', 'Chi non era in casa?'],
    ['Airone 2', 'Non si aspetta nessuno. Hanno lasciato dei biglietti sui tavoli.']],
    diario: 'I militari parlavano del «settore dodici». La piazza, la chiesa, i biglietti lasciati sui tavoli: è il mio paese. C\'erano due pullman di linea: ci hanno fatto salire le famiglie, con l\'elenco dei nomi in mano a un maresciallo. Chi non era in casa non è stato aspettato.' },
  { id: 'fam1', fam: 1, rete: 'trasporti', giorno: 0, min: .3, righe: [
    ['Airone 2', 'Airone 2 a Centrale. I pullman del settore dodici sono in movimento, camionetta in testa.'],
    ['Centrale', 'Non scendete verso la città. Ripeto: niente città, lì non c\'è più niente. Provinciale verso nord, fino alle colline.'],
    ['Airone 2', 'Ricevuto, verso nord. La strada è piena di gente a piedi. Vanno tutti dove andiamo noi.'],
    ['Centrale', 'Non fermatevi.']],
    diario: 'I pullman partiti dal mio paese, il «settore dodici», non sono andati verso la città: l\'ordine era di prendere la provinciale verso nord, fino alle colline. La strada era piena di gente che ci andava a piedi, da sola.' },
  { id: 'fam2', fam: 2, rete: 'presidi', giorno: 0, min: .35, righe: [
    ['Betulla', 'Qui Betulla, centro di accoglienza. Siamo tarati per trecento e ne ho dentro più di mille. L\'acqua è finita. Le medicine sono finite.'],
    ['Comando', 'Betulla, vi arrivano altri due pullman, dal settore dodici.'],
    ['Betulla', 'Quelli li faccio entrare, sono sull\'elenco. Ma fuori dal cancello ho una folla che nessuno ha chiamato, e fra qualche ora piove. Cosa gli dico?'],
    ['Comando', 'Tenete in ordine i registri. Sono l\'unico modo per ritrovare qualcuno.'],
    ['Betulla', 'Le ho chiesto un\'altra cosa, Comando.']],
    diario: 'Le famiglie del mio paese sono state portate in un centro di accoglienza chiamato «Betulla»: un capannone e delle tende sulle colline a nord. I nomi li scrivevano su dei registri. Era già pieno, senz\'acqua e senza medicine, e fuori dal cancello c\'era una folla.' },
  { id: 'fam3', fam: 3, rete: 'presidi', giorno: 1, da: 1440 + 12 * 60, min: .4, righe: [
    ['Betulla', 'Comando, qui Betulla. Ho finito la conta.'],
    ['Comando', 'Dica.'],
    ['Betulla', 'Dentro, diciannove morti. Fuori mi sono fermato a centoquaranta. Dei miei ne restano nove.'],
    ['Comando', '...E i civili ancora in piedi?'],
    ['Betulla', 'Li carico sui camion e li porto su da Castagno. È il centro più grande che abbiamo, avranno almeno l\'acqua. Risalgo il lago. Se la strada tiene, domani siamo lì.'],
    ['Comando', 'Autorizzato.'],
    ['Betulla', 'Non glielo stavo chiedendo.']],
    diario: 'La mattina dopo la pioggia, al centro di accoglienza, hanno contato i morti. Erano tantissimi. I pochi soldati rimasti hanno caricato i superstiti sui camion, per portarli nel centro più grande di tutti, a nord, risalendo il lago.' },
  { id: 'fam4', fam: 4, rete: 'presidi', giorno: 2, da: 2 * 1440 + 15 * 60, min: .45, righe: [
    ['Castagno', 'Qui Castagno. Sono arrivati i camion di Betulla. Li registro adesso, settore per settore.'],
    ['Comando', 'Quanti?'],
    ['Castagno', 'Meno di quelli che erano partiti. ...Dal settore dodici, una donna con dei ragazzi. Stanno bene. Lei chiede una cosa: se qualcuno passa da casa loro, il biglietto è ancora valido. Lo aspettano.'],
    ['Comando', 'Non possiamo mandare messaggi personali, lo sa.'],
    ['Castagno', 'Lo so. Infatti lo sto solo dicendo alla radio.']],
    diario: 'Il secondo giorno i camion sono arrivati al centro grande, a nord. Dal settore dodici, il nostro paese, c\'era una donna con dei ragazzi. Stanno bene. Ha chiesto di far sapere che il biglietto lasciato a casa è ancora valido: ti aspettano.' },
  // le montagne: ci sono arrivati con i lealisti, dopo la frattura al centro grande (fazioni.js). fino: l'ultimo giorno in cui succede davvero; dopo, è una registrazione (i bunker si svuotano all'alba del 18)
  { id: 'bunker', rete: 'montagna', giorno: 7, fino: 17, min: .55, quando: s => !s.bunker1 && Object.keys(s.indizi?.bunker || {}).length > 0, posto: 'bunker', righe: [
    ['Slitta 1', 'Vetta, qui Slitta 1, siamo col gasolio. Non trovo l\'ingresso, è tutto bianco.'],
    ['Vetta', 'Resta sull\'asfalto, in fondo alla valle. Non salire. Il piazzale è a destra, a pochi metri dalla strada, e lo teniamo sgombro dalla neve.'],
    ['Slitta 1', 'Vedo una parete di roccia e delle telecamere.'],
    ['Vetta', 'È la porta. Avvicinati piano, con le mani in vista. Vale per tutti.']],
    diario: 'Il bunker è in basso, accanto alla strada asfaltata che percorre la valle: un piazzale sgombro dalla neve, una parete di roccia, le telecamere. Bisogna avvicinarsi piano, con le mani in vista.' },
  // i cinque bunker: ogni notizia ha due versioni, secondo dov'è la famiglia in questa partita. traccia: il tratto che si viene a sapere
  ...[1, 0].map(v => ({ id: 'acqua' + v, rete: 'presidi', giorno: 8, fino: 17, min: .45, traccia: 'acqua', quando: s => s.bk?.noto && !s.bk.partiti && !s.bk.tr.acqua && vere(s, 'acqua') === !!v, righe: [
    ['Fureria', 'Dal settore dodici c\'è una donna che fa domande. Tutte le sere la stessa.'],
    ['Vetta', 'Che domanda?'],
    ['Fureria', v ? 'Se si può fare qualcosa per la cascata. I ragazzi non dormono, con quel rumore.' : 'Se è normale tutto questo silenzio. Dice che a casa almeno si sentiva la grondaia, e lì neanche una goccia.'],
    ['Vetta', 'Non dirlo per radio.'], ['Fureria', 'Non ho detto quale porta.']],
    diario: v ? 'Una donna del settore dodici si lamenta della cascata: di notte i ragazzi non dormono. Dove stanno loro c\'è una cascata.' : 'Una donna del settore dodici dice che c\'è troppo silenzio, nemmeno una goccia d\'acqua. Dove stanno loro non c\'è nessuna cascata.' })),
  ...[1, 0].map(v => ({ id: 'campana' + v, rete: 'montagna', giorno: 8, fino: 17, min: .5, traccia: 'campana', quando: s => s.bk?.noto && !s.bk.partiti && !s.bk.tr.campana && vere(s, 'campana') === !!v, righe: [
    ['Vetta', 'Controllo della sera. Settore dodici?'],
    ['Fureria', 'Presenti. Mangiano, dormono. Il più piccolo ha chiesto se fuori nevica.'],
    ['Vetta', 'E tu cosa gli hai detto?'],
    ['Fureria', v ? 'Che nevica. Adesso vuole suonare lui la campana, alle sei. L\'ho lasciato fare.' : 'Che nevica. Poi mi ha chiesto che ore erano. Lì non suona niente, nemmeno una campana: il tempo non lo sentono passare.']],
    diario: v ? 'I miei sono vivi. Il più piccolo la sera suona la campana. Dove stanno loro c\'è una campana.' : 'I miei sono vivi. Il più piccolo chiede sempre che ore sono: dove stanno loro non suona nessuna campana.' })),
  // i bunker si svuotano
  { id: 'scorte', rete: 'montagna', giorno: 15, fino: 17, min: .5, quando: saLassu, righe: [
    ['Fureria', 'Ho rifatto i conti. Per tutti, scorte per sei giorni. Quattro, se do il latte ai bambini.'],
    ['Vetta', 'Dai il latte ai bambini.'],
    ['Fureria', 'E il comando cosa dice?'],
    ['Vetta', 'Il comando non dice più niente. Ho smesso di aspettare che lo dica.'],
    ['Fureria', 'Stanotte ne mancavano altri tre, al cambio della guardia.'],
    ['Vetta', 'Lo so. Uno mi ha salutato.']],
    diario: 'Dove hanno portato i rifugiati, fra le montagne, le scorte stanno finendo. Dal comando non arrivano più ordini, e i soldati se ne vanno di notte, uno alla volta.' },
  { id: 'partenza', rete: 'montagna', giorno: 18, da: T_VUOTI, fino: 18, min: .5, quando: saLassu, righe: [
    ['Vetta', 'A tutte le porte, qui Vetta. È l\'ultima chiamata, poi spengo.'],
    ['Fureria', 'Ti sento.'],
    ['Vetta', 'Abbiamo diviso tutto. A noi quanto a loro, fino all\'ultima scatola. Chi va in città, chi nei boschi. Un gruppo va con Ivan, il cacciatore: conosce un posto isolato.'],
    ['Fureria', 'E tu?'],
    ['Vetta', 'Io ho aperto la porta. Adesso cammino.']],
    diario: 'I soldati rimasti fra le montagne hanno diviso le ultime scorte con i rifugiati e hanno aperto le porte. Ogni gruppo è andato per la sua strada: in città, nei boschi, verso un posto isolato. I miei erano con loro.' },
  { id: 'riparo', rete: 'montagna', giorno: 18, da: T_VUOTI, fino: 19, min: .5, quando: s => !!s.bk?.partiti && !s.riparo && !s.indizi?.riparo?.vista, righe: [
    ['Voce', 'C\'è ancora qualcuno, su questa rete? Siamo in quindici, a piedi. Il cacciatore apre la strada, e i ragazzi dietro battono la neve. Lo fanno diventare un gioco.'],
    ['Voce', 'Non chiedo niente. Volevo solo dire che camminiamo.'],
    ['Voce', '...Spengo, che le pile servono.']],
    diario: 'Un soldato parlava da solo, alla radio: erano in quindici, a piedi, dietro a un cacciatore, con dei ragazzi che battevano la neve. È il gruppo dei miei.' },
];
// giorni: [dal, al]. nota: la notizia che finisce nel diario
export const CONTORNO = [
  { id: 'c1', rete: 'presidi', giorni: [0, 3], min: .3, righe: [
    ['Comando', 'A tutte le unità ancora in ascolto: rispondete col vostro nome.'],
    ['Quercia', 'Quercia, presente. Undici uomini.'],
    ['Comando', 'Tasso? ...Tasso? ...Abete?'],
    ['Quercia', 'Comando, credo che ci siamo solo noi.']], nota: 'Dei reparti militari della zona, all\'appello radio ha risposto quasi nessuno: poche decine di uomini in tutto.' },
  { id: 'c2', rete: 'trasporti', giorni: [0, 5], min: .3, righe: [
    ['Airone 4', 'Il ponte è pieno di auto ferme. Le spostiamo a mano.'],
    ['Centrale', 'Quanto ci mettete?'],
    ['Airone 4', 'C\'è ancora gente dentro, Centrale. Dateci il tempo che ci vuole.']], nota: 'I convogli militari avanzano piano: sui ponti e sulle strade grandi le auto morte vanno spostate a mano, una per una.' },
  { id: 'c3', rete: 'montagna', giorni: [0, 8], min: .4, righe: [
    ['Vetta', 'Misura delle otto, sopra i mille metri: quasi pulito. La nube è passata più in basso.'],
    ['Comando', 'E l\'acqua?'],
    ['Vetta', 'Le sorgenti alte sono buone. Sotto i cinquecento non berrei niente.']], nota: 'Le misure dei militari in quota: sopra i mille metri l\'aria è quasi pulita, e l\'acqua delle sorgenti alte è buona.' },
  { id: 'c4', rete: 'presidi', giorni: [4, 6], min: .3, righe: [
    ['Quercia', 'I carabinieri giù in paese chiedono il cambio. Sono in strada da cinque giorni.'],
    ['Comando', 'Il cambio non c\'è.'],
    ['Quercia', 'Allora tra poco non ci saranno più nemmeno loro. Hanno famiglia anche loro, Comando.']], nota: 'Carabinieri e poliziotti sono allo stremo: niente cambi, niente viveri, e molti pensano solo a tornare a casa.' },
  { id: 'c5', rete: 'trasporti', giorni: [4, 11], min: .35, righe: [
    ['Airone 4', 'Mi restano sessanta litri. Poi il camion lo lascio dov\'è.'],
    ['Centrale', 'Se lo lasci, chiudilo a chiave.'],
    ['Airone 4', 'Centrale, chi vuole aprirlo lo apre. Meglio che ci trovi una coperta.']], nota: 'Ai militari manca il gasolio: i camion senza carburante vengono abbandonati dove si fermano, con il carico ancora dentro.' },
  { id: 'c6', rete: 'presidi', giorni: [8, 11], min: .3, righe: [
    ['Quercia', 'Sono passato al posto di blocco sulla provinciale. Non c\'è più nessuno.'],
    ['Comando', 'E la caserma?'],
    ['Quercia', 'Porta aperta, divise per terra. Se ne sono andati tutti.'],
    ['Comando', 'Allora l\'ordine pubblico siamo noi. In quanti siamo?'],
    ['Quercia', 'Oggi? Nove.']], nota: 'Dopo una settimana carabinieri e polizia hanno abbandonato il servizio. A tenere l\'ordine restano pochi soldati, troppo pochi.' },
  { id: 'c7', rete: 'presidi', giorni: [8, 13], min: .3, righe: [
    ['Quercia', 'Ho trecento persone al cancello e acqua per due giorni.'],
    ['Comando', 'Prima i bambini e i feriti.'],
    ['Quercia', 'Sono tutti bambini o feriti.']], nota: 'I pochi militari rimasti non riescono più a sfamare chi chiede aiuto: ai loro cancelli ci sono centinaia di persone.' },
  { id: 'c8', rete: 'trasporti', giorni: [8, 14], min: .35, righe: [
    ['Airone 4', 'Ci hanno sparato! Un tronco di traverso sulla strada, e gente armata sui due lati.'],
    ['Centrale', 'Quanti?'],
    ['Airone 4', 'Una ventina, e organizzati. Uno dava gli ordini. Si sono presi il camion.'],
    ['Centrale', 'D\'ora in poi si viaggia solo di notte, a fari spenti.']], nota: 'Bande organizzate fermano i convogli con un tronco sulla strada. Se vedi una strada sbarrata, giraci al largo.' },
  { id: 'c9', rete: 'montagna', giorni: [7, 17], min: .45, righe: [
    ['Vetta', 'Sale gente a piedi, a famiglie intere. Con le scarpe da città.'],
    ['Comando', 'Fermateli prima della neve.'],
    ['Vetta', 'E per dirgli di andare dove? Io apro il rifugio e accendo la stufa.']], nota: 'Tanta gente sale a piedi verso le montagne, senza l\'attrezzatura giusta. Gli alpini aprono i rifugi a chi arriva.' },
  { id: 'c10', rete: 'presidi', giorni: [11, 14], min: .35, righe: [
    ['Quercia', 'La banda giù in valle adesso fa pagare chi passa. Cibo, o quello che hai addosso.'],
    ['Comando', 'Non ingaggiate. Non abbiamo né gli uomini né le munizioni.'],
    ['Quercia', 'Quindi la valle è loro.'],
    ['Comando', 'Per ora la valle è loro.']], nota: 'Interi territori sono in mano alle bande, che fanno pagare chi passa. I militari hanno l\'ordine di non affrontarle.' },
  { id: 'c12', rete: 'montagna', giorni: [15, 17], min: .45, righe: [
    ['Vetta', 'Qui Vetta. Dalla pianura non risponde più nessuno da ieri sera.'],
    ['Fureria', 'Neanche a me. Il comando non c\'è più.'],
    ['Vetta', 'E noi?'],
    ['Fureria', 'Noi abbiamo della gente da tenere al caldo. Finché c\'è, restiamo.']], nota: 'Il comando dei militari non risponde più. In montagna resistono solo i reparti in montagna, che tengono al riparo un po\' di gente. Dove, non l\'hanno detto.' },
  { id: 'c16', rete: 'presidi', giorni: [19, 90], min: .35, righe: [
    ['Quercia', 'Vetta, qui Quercia. Vetta, rispondi.'],
    ['Quercia', 'Fureria? ...Qualcuno, lassù?'],
    ['Quercia', 'Va bene. Riprovo stasera.']], nota: 'Dalle montagne non risponde più nessuno. Anche gli ultimi reparti in quota hanno spento le radio.' },
  { id: 'c13', rete: 'presidi', giorni: [5, 6], min: .35, righe: [
    ['Castagno', 'Qui Castagno. L\'ordine di trasferire i civili. Chi l\'ha firmato?'],
    ['Comando', 'È arrivato dal governo.'],
    ['Castagno', 'Metà dei miei dice che il governo non c\'è più. Vogliono le chiavi dell\'armeria.'],
    ['Comando', 'E lei?'],
    ['Castagno', 'Io le ho in tasca. Per adesso.']], nota: 'Al centro grande i soldati litigano: c\'è l\'ordine di spostare i rifugiati ancora più a nord, e metà di loro non vuole obbedire. Vogliono le armi.' },
  { id: 'c14', rete: 'trasporti', giorni: [7, 12], min: .35, faz: 1, righe: [
    ['Airone 4', 'Ho visto i camion di Castagno. Salivano a fari spenti, pieni di gente.'],
    ['Centrale', 'Quanti soldati di scorta?'],
    ['Airone 4', 'Quattro. Di quaranta. Uno mi ha detto: gli altri si sono presi il centro, e ci hanno sparato mentre caricavamo i bambini.'],
    ['Centrale', '...Gli altri dicono che avete sparato voi.']], nota: 'La notte fra il sesto e il settimo giorno, al centro grande, i soldati si sono sparati fra di loro. Quelli rimasti fedeli agli ordini hanno portato via i rifugiati, verso nord.' },
  { id: 'c15', rete: 'presidi', giorni: [8, 90], min: .3, faz: 1, righe: [
    ['Quercia', 'A chi ha la fascia ruggine e ascolta questa rete: ridateci i nostri feriti.'],
    ['Voce', 'Venite a prenderli. Senza fucili.'],
    ['Quercia', 'L\'ultima volta ci avete sparato.'],
    ['Voce', 'L\'ultima volta avete sparato voi.']], nota: 'Lealisti e reazionari si parlano ancora alla radio, ma solo per accusarsi. Ognuno dice che ha cominciato l\'altro.' },
  { id: 'c11', rete: 'trasporti', giorni: [12, 15], min: .35, righe: [
    ['Airone 4', 'Centrale, ultimo viaggio. Dopo questo consegno le chiavi.'],
    ['Centrale', 'Non c\'è più nessuno a cui consegnarle. Tienile.']], nota: 'I trasporti militari sono quasi fermi: chi guidava i convogli sta lasciando il servizio.' },
];

// quanto bene si sente, da 0 a 1. z: quota in metri; dentro: sei al chiuso; notte: 0-1; tempesta: 0-1; abil: livello di Elettricità
export const segnale = ({ z, dentro, notte, tempesta, abil }) =>
  Math.max(.05, Math.min(1, .4 + Math.max(0, Math.min(1, (z - 250) / 900)) * .42 + (dentro ? -.05 : .08) + notte * .06 + abil * .03 - tempesta * .22));

// la conversazione in onda adesso su una rete, o null. s: lo stato della partita; giorno e t (minuti) di gioco
export function inOnda(s, rete, giorno, t) {
  const m = s.radioMil;
  if ((m.next || 0) <= t) {
    const p = PISTA.find(c => c.rete === rete && !m.ok[c.id] && giorno >= c.giorno && t >= (c.da || 0) && (c.quando ? c.quando(s) : (s.fam || 0) === c.fam));
    if (p) return p;
  }
  if ((m.muta[rete] || 0) > t) return null;
  return CONTORNO.find(c => c.rete === rete && !m.ok[c.id] && giorno >= c.giorni[0] && giorno <= c.giorni[1]) || null;
}
// un pezzo della pista ascoltato giorni dopo i fatti: non parlano adesso, è una registrazione rimandata in onda
export const registrata = (c, giorno) => giorno > (c.fino ?? (c.fam !== undefined ? c.giorno : Infinity));
export const diPista = c => PISTA.includes(c);
export const notaDi = c => c.diario || c.nota;
// le battute come le senti: sotto il segnale che serve, più è debole e più parole si perdono nel fruscio
export function ascolta(c, sig) {
  const perse = sig >= c.min ? 0 : Math.min(.85, .45 + (c.min - sig) * 1.6);
  return c.righe.map(([chi, r], i) => [perse && hash(i, 7, 91) < perse ? '???' : chi,
    r.split(' ').map((w, j) => hash(i * 31 + j, w.length, 92) < perse ? '…' : w).join(' ').replace(/…( …)+/g, '…')]);
}

// il suono in cuffia: lo scatto del pulsante, il fruscio, e una voce lontana di cui si sente solo il ritmo
export function suona(st, sig, voce) {
  if (!st) return; const { A, dest } = st, t = A.currentTime + .03, D = voce ? 4.5 : 2.2;
  const nb = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const n = A.createBufferSource(), bp = A.createBiquadFilter(), g = A.createGain(), f = .05 + (1 - sig) * .13;
  n.buffer = nb; n.loop = true; bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = .7;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(f * 1.6, t + .04); g.gain.setTargetAtTime(f, t + .1, .15); g.gain.setTargetAtTime(0, t + D, .12);
  n.connect(bp).connect(g).connect(dest); n.start(t); n.stop(t + D + .8);
  if (!voce) return;
  const o = A.createOscillator(), b1 = A.createBiquadFilter(), hp = A.createBiquadFilter(), v = A.createGain();
  o.type = 'sawtooth'; b1.type = 'bandpass'; b1.Q.value = 3; hp.type = 'highpass'; hp.frequency.value = 450; v.gain.setValueAtTime(0, t);
  for (let k = t + .35; k < t + D - .3;) { const L = .07 + Math.random() * .11; // una sillaba dopo l'altra
    o.frequency.setValueAtTime(105 + Math.random() * 40, k); b1.frequency.setValueAtTime(600 + Math.random() * 1100, k);
    v.gain.setTargetAtTime(.16 * (.35 + sig * .65), k, .015); v.gain.setTargetAtTime(0, k + L, .02); k += L + .05 + (Math.random() < .15 ? .3 : 0); }
  o.connect(b1).connect(hp).connect(v).connect(dest); o.start(t); o.stop(t + D);
  const q = A.createOscillator(), qg = A.createGain(); q.frequency.value = 1150; qg.gain.setValueAtTime(0, t + D - .16); qg.gain.linearRampToValueAtTime(.05, t + D - .15); qg.gain.setValueAtTime(.05, t + D - .04); qg.gain.linearRampToValueAtTime(0, t + D);
  q.connect(qg).connect(dest); q.start(t + D - .17); q.stop(t + D + .02);
}
