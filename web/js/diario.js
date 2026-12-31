// Il diario del giocatore (J): il racconto della partita in ordine di tempo, che si scrive da solo.
// Qui ci sono le regole, i testi e la pagina; game.js chiama raccontoStep ogni secondo e racconta() per i fatti che non lasciano traccia nello stato.
// st.racconto = { v: [{ k: chiave, t: minuti, txt, l: luogo, p: 1 scoperta breve, s: 1 senza data }], con: { nome: 1 } gli animali con te, letto }
// Nel racconto entrano anche le voci di st.diary di tipo 'famiglia' e 'cronaca'; le altre restano nella scheda «Voci e notizie».
import { CRONACA, CROLLO, BANDE_FINE } from './societa.js';
import { rifById, quota } from './rifugi.js';
import { NUOVO_PAESE, certo } from './indizi.js';
import { DUBBIO, CONTA, conto } from './abbandono.js';
import { nome, stato, BUNKER, vuoti } from './bunker.js';
import { contoF } from './fazioni.js';

const G = 1440, INIZIO = 16 * 60 + 15, esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ora = t => `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const data = g => new Date(2026, 11, 19 + g).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });

// gli edifici che vale la pena segnare quando ci entri
const POSTI = {
  alimentari: 'Un negozio di alimentari', supermercato: 'Un supermercato', farmacia: 'Una farmacia', ferramenta: 'Una ferramenta', bar: 'Un bar', capannone: 'Un capannone', hangar: 'Un hangar',
  chiesa: 'Una chiesa', scuola: 'Una scuola', distributore: 'Un distributore', municipio: 'Il municipio, con il rifugio antiatomico', cascina: 'Una cascina', maneggio: 'Un maneggio',
  armeria: 'Un\'armeria', brico: 'Un centro bricolage', sport: 'Un negozio di sport e montagna', ospedale: 'Un ospedale', ambulatorio: 'Un ambulatorio', veterinario: 'Una clinica veterinaria',
  carabinieri: 'Una caserma dei Carabinieri', pompieri: 'Una caserma dei Vigili del Fuoco', officina: 'Un\'officina', elettronica: 'Un negozio di elettronica', abbigliamento: 'Un negozio di vestiti',
  panetteria: 'Una panetteria', macelleria: 'Una macelleria', vivaio: 'Un vivaio', agrario: 'Un consorzio agrario', cantiere: 'Un cantiere', posta: 'Un ufficio postale', banca: 'Una banca', baita: 'Una baita',
};
const COSE = {
  carta_topografica: 'Una carta topografica della zona', carta_stradale: 'Un atlante stradale', cartina_sentieri: 'Una carta dei sentieri', guida_rifugi: 'Una guida ai rifugi',
  geiger: 'Un contatore Geiger', binocolo: 'Un binocolo', drone: 'Un drone che vola ancora',
};

// I fatti che si leggono dallo stato della partita: valgono quindi anche per le partite iniziate prima del diario.
// [chiave, quando, testo, il momento esatto se si conosce]
const FATTI = [
  ['inizio', () => true, 'Un lampo bianco verso sud, e la macchina è morta in mezzo alla provinciale. Il telefono è nero. Stamattina a casa c\'erano tutti: devo tornare da loro prima che cominci a cadere la cenere.', () => INIZIO],
  ['casa', s => s.home, 'Sono a casa. La porta era aperta, i cassetti svuotati in fretta. Sul tavolo della cucina c\'era un biglietto: li hanno portati via i carabinieri, in un centro di raccolta. Non sapevano dove. Li troverò.'],
  ['pioggia', s => s.t > G + 5.5 * 60, 'Prima dell\'alba è piovuto per un\'ora, una pioggia scura e pesante, con i tuoni sopra la testa. Tutto quello che era nel cielo è venuto giù. Sono ancora vivo.', () => G + 5.5 * 60],
  ...Object.keys(CRONACA).map(Number).filter(g => g !== BANDE_FINE).map(g => ['cronaca' + g, s => s.t >= g * G + 7 * 60, CRONACA[g], () => g * G + 7 * 60]),
  ['natale', s => s.t >= 6 * G + 8 * 60, 'È Natale. A casa a quest\'ora ci sarebbe la carta dei regali per terra. Mi sono fatto gli auguri da solo, a voce bassa.', () => 6 * G + 8 * 60],
  ['capodanno', s => s.t >= 13 * G, 'È cominciato il 2027. Niente botti, niente luci. Solo il freddo, e il buio fino all\'orizzonte.', () => 13 * G],
  ['radio_mil', s => !!s.radioMil, 'Ho una radio dell\'esercito che funziona ancora. In cuffia i militari si parlano: se dicono dove hanno portato la gente, lo saprò.'],
  ['corrente', s => s.gev?.power, 'Ho riacceso la corrente. Una lampadina, una sola, e sono rimasto a guardarla come se fosse un miracolo.'],
  ['nausea', s => s.flagNausea, 'Ho la nausea e un sapore di metallo in bocca. Sono le radiazioni. Devo stare più attento.'],
  ['malato', s => s.flagSick, 'Mi cadono i capelli a ciuffi. So cosa vuol dire.'],
  ['barconi', s => s.bargeTold, 'Al largo del lungolago ci sono tre barconi enormi, incatenati alle boe. Lì sopra non ti raggiunge nessuno.'],
  ['pesca', s => s.pesca?.tot, 'Ho pescato qualcosa. Il galleggiante è andato giù e per un minuto non ho pensato ad altro. Stasera si mangia pesce.'],
  ['pescaGrossa', s => s.pesca?.max >= 6, 'Ho tirato su un pesce enorme, di quelli che poi si raccontano. Le braccia mi tremano ancora. Mi manca qualcuno a cui dirlo.'],
  ['isola', s => s.isola?.vista, 'C\'è un\'isola, in mezzo al fiume. Una casa vuota, alberi giganteschi, nessun ponte. Da ragazzo mi chiedevo chi ci vivesse. Adesso nessuno.'],
  ['isolaCamino', s => s.isola?.up.camino, 'Ho rifatto il camino della casa sull\'isola, mattone su mattone. Stasera dal fiume si vedrà un filo di fumo, ma chi lo vede non può arrivare.'],
  ['isolaFinita', s => s.isola?.finita, 'La casa sull\'isola è finita: luce, acqua, letti, un orto, i cavalli al coperto. Quando li troverò, è qui che li porterò.'],
  ['castello', s => s.castello?.visto, 'Dietro i rampicanti dell\'isola c\'era un castello. Torri mozze, tetti sfondati, una corte piena d\'erba. L\'ho avuto davanti agli occhi per tutta la vita, dall\'altra riva, e non l\'ho mai visto.'],
  ['castelloFinito', s => s.castello?.finito, 'Stasera ho issato le bandiere. L\'ho trovato con l\'erba nelle stanze e adesso ci sono i camini accesi. Una cosa sola, in tutto questo, è andata al contrario: era una rovina e non lo è più.'],
  ['castelloTesoro', s => s.castello?.tesoro, 'I tre sigilli hanno aperto il portale. Oro dappertutto, e adesso l\'oro non vale niente. Mi sono seduto lì in mezzo e ho riso da solo per un quarto d\'ora.'],
  ['centroSeen', s => s.centroSeen, 'Ho trovato il centro di accoglienza, sulla collina. Attorno al cancello ci sono i morti, tantissimi, civili e soldati. Vivo non c\'è più nessuno.'],
  ['centro', s => s.centro, 'Su un tavolo del centro c\'erano i registri. I loro nomi, uno sotto l\'altro, con la nostra via. Accanto, a penna: «vivi», e una freccia verso nord. Li hanno caricati sui camion.'],
  ['centroDubbio', s => s.centro && !s.abb?.vero, DUBBIO],
  ['bunker', s => s.bunker1, 'I bunker esistono davvero, scavati nella roccia, accanto alla strada della valle. Sono a un passo da loro, e non basta.'],
];

const nuovo = () => ({ v: [], con: {} });
const scritto = (R, k) => R.v.some(x => x.k === k);
// scrive una voce: una volta sola per chiave (senza chiave, sempre)
export function racconta(s, k, txt, l = '', o = {}) {
  const R = s.racconto ||= nuovo(); if (k && scritto(R, k)) return false;
  R.v.push({ ...(k ? { k } : {}), t: s.t, txt, ...(l ? { l } : {}), ...o }); return true;
}
// un animale che perdi: chi chiama sa com'è successo
export function addio(s, nome, txt, l) { const R = s.racconto ||= nuovo(); delete R.con[nome]; racconta(s, '', txt, l); }

// C, da game.js: { luogo(x, y) il nome del posto (senza argomenti: dove sei), dentro: { kind, id, x, y } l'edificio in cui sei, paese: il paese in cui sei, mezzo: il nome del mezzo acceso che guidi, barca, casa: il paese di casa }
export function raccontoStep(s, C) {
  // partita iniziata prima del diario: quello che risulta già fatto si scrive senza data
  const vecchia = !s.racconto && s.t > INIZIO + 30, R = s.racconto ||= nuovo(), o = p => ({ ...(p ? { p: 1 } : {}), ...(vecchia ? { s: 1 } : {}) });
  const metti = (k, txt, p, l) => { if (!scritto(R, k)) racconta(s, k, txt, vecchia && l === undefined ? '' : l ?? C.luogo(), o(p)); };
  for (const [k, ok, txt, quando] of FATTI) if (!scritto(R, k) && ok(s)) quando ? R.v.push({ k, t: quando(s), txt }) : metti(k, txt);
  for (const [id, t] of Object.entries(s.rifugi || {})) { const r = !scritto(R, 'rif' + id) && rifById(id); if (r) R.v.push({ k: 'rif' + id, t, txt: `${r.n}, ${quota(r)} metri. ${r.biv ? 'Un bivacco: quattro pareti, qualche branda e il vento fuori.' : 'Muri di pietra, una stufa, delle cuccette. Qui si può passare l\'inverno.'}` }); }
  for (const [k, h] of Object.entries(s.casette || {})) if (!scritto(R, 'al' + k)) h.t ? R.v.push({ k: 'al' + k, t: h.t, txt: ALBERO, l: C.luogo(h.x, h.y) }) : metti('al' + k, ALBERO, 0, C.luogo(h.x, h.y));
  for (const b of Object.values(C.barconi || [])) if (b.vis) metti('barcone' + b.id, `Sono salito a bordo del barcone «${b.name}». Un letto vero, una stufa, l'acqua tutt'intorno. Può diventare una casa.`);
  for (let i = 1; i <= Math.min(2, s.captures || 0); i++) metti('fermo' + i, i === 1 ? 'Mi hanno fermato. Una notte in una palestra piena di gente seduta per terra, poi un appuntato mi ha aperto la porta di nascosto. ' + (s.t < CONTA ? 'Ha detto che le famiglie le hanno portate ai centri di raccolta, verso le colline.' : 'Ha detto che nei centri qui attorno non c\'è più nessuno: chi si è salvato è nel centro grande, a nord.') : 'Mi hanno preso di nuovo. La prossima volta mi caricano su un camion, e da lì non si torna.');
  // gli animali che viaggiano con te
  const con = {}; for (const h of [s.horse, s.parkedHorse, s.cargoHorse, ...s.cavalli || []]) if (h?.name) con[h.name] = 'cavallo'; if (s.dog?.name) con[s.dog.name] = s.dog.kind || 'cane';
  for (const [n, tipo] of Object.entries(con)) if (!R.con[n]) { R.con[n] = 1; racconta(s, '', { cavallo: `Ho un cavallo. Lo chiamo ${n}. Con lui la strada verso nord fa meno paura.`, cane: `Un cane ha deciso di fidarsi di me. Lo chiamo ${n}. Da adesso siamo in due.`, lupo: `Un lupo ha mangiato dalla mia mano e non se n'è più andato. Lo chiamo ${n}.`, orso: `Non ci crederà nessuno: un orso mi segue. Lo chiamo ${n}.` }[tipo] || `Non sono più solo: con me c'è ${n}.`, vecchia ? '' : C.luogo(), o()); }
  for (const n of Object.keys(R.con)) if (!con[n]) addio(s, n, `${n} non è più con me.`, C.luogo());
  // scoperte brevi: posti, paesi, carte e strumenti
  for (const a of s.armiViste || []) metti('posto' + a.x0 + ',' + a.y0, POSTI[a.k] || a.k, 1, C.luogo(a.x, a.y));
  if (C.dentro && POSTI[C.dentro.kind]) metti('posto' + C.dentro.id, POSTI[C.dentro.kind], 1, C.luogo(C.dentro.x, C.dentro.y));
  for (const k in COSE) if (s.inv[k] > 0) metti('cosa' + k, COSE[k], 1);
  if (C.paese && C.paese !== C.casa) metti('paese' + C.paese, NUOVO_PAESE, 1, C.luogo());
  if (C.mezzo) metti('mezzo', `Ho rimesso in moto un mezzo: ${C.mezzo}. Dopo tutto questo silenzio, il rumore del motore fa quasi paura.`);
  if (C.barca) metti('barca', 'Ho preso una barca. Dall\'acqua la riva sembra quella di sempre.');
}
const ALBERO = 'Ho finito la piattaforma tra i rami. Quassù non mi raggiunge nessuno: dormirò con tutti e due gli occhi chiusi.';

// ---------- la pagina ----------
// a che punto è la storia, adesso
function punto(s, C) {
  const f = s.fam || 0, P = [];
  P.push(!s.home && !s.fam ? 'Non so niente dei miei. Prima cosa: arrivare a casa e mettermi al chiuso.'
    : s.fuga?.arr ? s.fuga.bordo ? 'Siamo tutti sul barcone, in mezzo alla zona di chi ci cerca. Qui non possiamo restare. Dove andare, dobbiamo ancora deciderlo.' : 'Siamo scesi dal barcone, tutti insieme. Finché ci cercano, è l\'unico tetto che abbiamo.'
    : s.vend?.rifA ? 'Gli uomini del Maggiore sono tornati al rifugio, e i miei sono chiusi dentro. Devo tornare da loro.'
    : s.fuga ? s.fuga.con ? `Li ho ritrovati, e adesso viaggiamo insieme. Hanno freddo e fame.${s.vend?.fam ? ' Ci stanno cercando: dobbiamo arrivare al barcone.' : ''}` : `I miei mi aspettano dove li ho lasciati. Devo tornare a prenderli${s.vend?.fam ? ', e poi al barcone' : ''}.`
    : s.ass?.casa ? 'Li ho ritrovati. Sono al rifugio, al caldo, e la porta si apre quando busso. Devo portarli via con me.'
    : s.ass?.esito ? 'Quelli che assediavano il rifugio non ci sono più. Devo solo bussare alla porta.'
    : s.ass?.visto ? 'I miei sono nel rifugio, vivi, e fuori ci sono degli uomini armati che aspettano che escano. Devo liberarli.'
    : s.riparo ? 'Ho trovato il rifugio verso cui sono partiti i miei. C\'erano solo delle orme, mezze coperte. Devo tornare a guardare.'
    : s.bk?.partiti ? `I miei hanno lasciato ${nome(s.bk.vero)} con un gruppo guidato da Ivan, un cacciatore, quando le scorte sono finite. ${certo(s, 'riparo') ? 'Ho visto il rifugio dove andavano. Ci vado.' : 'Vanno verso un rifugio della zona. Non so quale: devo mettere insieme gli indizi.'}`
    : s.bk?.trovati ? s.bk.avviso ? `L'ultima volta erano dentro ${nome(s.bk.vero)}, e le scorte stavano finendo. Devo tornare a vedere.` : `So dove sono: dentro ${nome(s.bk.vero)}. La porta non si apre: le scorte sono contate, e gli ordini arrivano sempre meno.`
    : s.bk?.certo ? `Ho capito qual è la porta: ${nome(s.bk.vero)}. È lì che devo andare.`
    : s.bunker1 && vuoti(s) && Object.keys(s.bk?.vuoti || {}).length ? 'I bunker sono abbandonati. I miei erano dietro una di quelle cinque porte: devo trovare quale, e capire dove sono andati.'
    : s.bunker1 ? `I miei sono dietro una di cinque porte, e tutti dicono di no. ${(n => n ? `Ne ho escluse ${n}.` : 'Devo confrontare quello che vedo con quello che so.')(s.bk ? BUNKER.filter((_, i) => stato(s, i) === 'no').length : 0)}`
    : s.frattura?.vero ? `I miei li hanno portati a nord i lealisti, la notte in cui i soldati del centro grande si sono sparati fra di loro. ${certo(s, 'bunker') ? 'Sulla strada di quella valle c\'è un camion della colonna, rimasto fermo. In cabina può esserci scritto dove li hanno portati.' : 'Mi resta quella valle cerchiata sulla carta.'}`
    : s.frattura?.t ? `Il centro grande è vuoto: lo tengono i reazionari. I miei li hanno portati via gli altri, verso nord. Voglio capire che cosa è successo lì dentro. ${contoF(s)}`
    : s.grande ? `I miei sono arrivati al centro grande il secondo giorno. Lì non mi fanno entrare, e che cosa sia successo dopo non lo so. ${certo(s, 'bunker') ? 'Sulla strada di quella valle c\'è un camion della colonna, rimasto fermo. In cabina può esserci scritto dove li hanno portati.' : 'Mi resta quella valle cerchiata sulla carta.'}`
    : f >= 4 || s.centro ? certo(s, 'grande') ? 'Ho trovato il centro grande. È lì che i camion hanno portato i miei, ed è lì che devo andare.' : 'La mattina dopo la pioggia i miei li hanno caricati sui camion, verso un centro più grande, a nord. Nessuno sa dirmi dove: devo mettere insieme gli indizi e stringere la zona.'
    : f >= 3 || s.centroSeen ? 'I miei sono passati da un centro di accoglienza, in collina verso nord. Lì ci sono i registri con i nomi.'
    : f >= 2 ? 'I pullman con le famiglie sono andati a nord, verso le colline. Non so ancora dove si sono fermati.'
    : f >= 1 ? 'Hanno caricato la gente sui pullman, in piazza. Devo capire da che parte sono andati.'
    : 'I miei li hanno portati via i carabinieri. Non so dove. Qualcuno, qui intorno, deve aver visto qualcosa.');
  if (s.centro && !s.abb?.vero) P.push(`Al centro di accoglienza ci sono morti da tutte e due le parti del cancello. Voglio capire che cosa è successo. ${conto(s)}`);
  const g = Math.floor(s.t / G);
  P.push(g >= BANDE_FINE ? 'In pianura ogni zona ha un padrone.' : g >= CROLLO ? 'Carabinieri e polizia hanno lasciato le strade. Le bande si stanno spartendo il territorio.' : 'C\'è il coprifuoco: se mi trovano per strada mi portano via.');
  if (s.faz?.sa) P.push('Chi portava una divisa si è diviso: i lealisti aspettano ancora un governo, i reazionari comandano da soli. Si sparano fra di loro, e contro bande e sbandati.' + (s.faz.r <= -3 ? ' Per i reazionari sono un nemico.' : '') + (s.faz.l <= -3 ? ' Per i lealisti sono un nemico.' : ''));
  if (s.vend?.sa) P.push(s.vend.fam ? 'L\'uomo che tiene la statale del lago cerca me e tutta la mia famiglia, e non si fermerà. Bisogna scappare lontano.' : 'Sono ricercato. Ho ucciso il fratello minore dell\'uomo che tiene la statale del lago, e i suoi mi danno la caccia.');
  const con = Object.keys(s.racconto?.con || {}); if (con.length) P.push(`Con me: ${con.join(', ')}.`);
  const nR = Object.keys(s.rifugi || {}).length; if (nR) P.push(`Rifugi di montagna trovati: ${nR}.`);
  if (s.viaNord?.k && !s.bunker1) P.push(s.viaNord.k === 'acqua' ? 'A nord ci vado per acqua, lontano dalle strade.' : 'A nord ci vado per terra.');
  if (s.goal?.n) P.push(`Adesso vado verso: ${s.goal.n}.`);
  return `<h4>A che punto sono</h4>${P.map(p => `<p>${esc(p)}</p>`).join('')}`;
}
export function raccontoHtml(s, C) {
  const R = s.racconto || nuovo(), letto = R.letto ?? Infinity;
  const V = [...R.v.filter(x => !x.s), ...(s.diary || []).filter(x => x.kind === 'famiglia' || x.kind === 'cronaca').map(x => ({ t: x.t ?? 0, txt: x.txt, l: x.l, da: x.kind === 'famiglia' ? x.from : '' }))].map((x, i) => [x, i]).sort((a, b) => a[0].t - b[0].t || a[1] - b[1]).map(x => x[0]);
  const breve = (L, conOra) => L.length ? `<ul class="dscop">${L.map(x => `<li${x.t > letto ? ' class="nuovo"' : ''}>${conOra ? `<time>${ora(x.t)}</time>` : ''}<span>${esc(x.txt)}${x.l ? ` <small>${esc(x.l)}</small>` : ''}</span></li>`).join('')}</ul>` : '';
  const voce = (x, conOra) => `<div class="dvoce${x.t > letto ? ' nuovo' : ''}">${conOra ? `<small><time>${ora(x.t)}</time>${x.l ? ' · ' + esc(x.l) : ''}</small>` : ''}<p>${x.da ? `«${esc(x.txt)}»` : esc(x.txt)}</p>${x.da ? `<small>L'ho saputo da: ${esc(x.da)}</small>` : ''}</div>`;
  const giorni = new Map(); for (const x of V) { const g = Math.floor(x.t / G); if (!giorni.has(g)) giorni.set(g, []); giorni.get(g).push(x); }
  const senza = R.v.filter(x => x.s); let h = '', primo = true;
  for (const [g, L] of giorni) {
    h += `<section><h4>Giorno ${g} <span>${data(g)}</span></h4>${L.filter(x => !x.p).map(x => voce(x, true)).join('')}${breve(L.filter(x => x.p), true)}</section>`;
    if (primo && senza.length) h += `<section><h4>Nei giorni passati <span>non ho segnato quando</span></h4>${senza.filter(x => !x.p).map(x => voce(x, false)).join('')}${breve(senza.filter(x => x.p), false)}</section>`;
    primo = false;
  }
  return `<div class="diario"><div class="dpag" tabindex="0" aria-label="Il racconto">${h}</div><aside>${punto(s, C)}</aside></div>`;
}
export const quandoDove = x => `${x.t != null ? `Giorno ${Math.floor(x.t / G)}, ${ora(x.t)}` : ''}${x.l ? ' · ' + x.l : ''}`;
