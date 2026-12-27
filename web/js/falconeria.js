// Falconeria: i corvi e i rapaci che puoi addomesticare, i compiti che impari a insegnargli, i numeri dell'abilità.
// Il volo e il disegno sono in uccelli.js; qui niente stato del gioco: solo dati e conti. st.falco lo tiene game.js.

export const ANIMALI_MIN = 3; // si comincia ad addomesticare quando con gli animali ci sai già fare: abilità Animali a questo livello (lo stesso di req in skills.js)
const R = Math.random, tra = (a, b) => a + Math.floor(R() * (b - a + 1));
const ONNIVORO = ['carne', 'pesce', 'uova', 'carne_cotta', 'pesce_cotto', 'pane', 'cracker', 'biscotti', 'castagne', 'bacche', 'mela', 'semi', 'tonno', 'carne_scatola'], CARNE = ['carne', 'pesce'];
// min: livello di Falconeria; pasti: quante volte deve mangiare da te; ogni: minuti fra un pasto e l'altro; guanto: senza, gli artigli ti aprono la mano;
// r: fin dove arriva la sua vista quando vola alto (m); scappa: quanto è facile che si spaventi; preda: cosa riporta quando caccia
export const UCCELLI = {
  corvo: { min: 0, pasti: 3, ogni: 40, cibo: ONNIVORO, r: 350, scappa: .1, nomi: ['Pece', 'Carbone', 'Notte', 'Edgar', 'Fumo', 'Nerina'], arriva: .85, sveglio: 1 },
  cornacchia: { min: 0, pasti: 3, ogni: 40, cibo: ONNIVORO, r: 350, scappa: .1, nomi: ['Cenere', 'Grigia', 'Nebbia', 'Bruma', 'Zolfo', 'Berta'], arriva: .85, sveglio: 1 },
  imperiale: { min: 1, pasti: 4, ogni: 50, cibo: ONNIVORO, r: 500, scappa: .14, nomi: ['Odino', 'Corvina', 'Merlino', 'Ombra', 'Ugo', 'Morgana'], arriva: .65, sveglio: 1 },
  gheppio: { min: 1, pasti: 4, ogni: 60, cibo: CARNE, guanto: 1, r: 400, scappa: .16, nomi: ['Freccia', 'Rame', 'Zefiro', 'Spina', 'Favilla', 'Lampo'], arriva: .55, preda: ['un topo', .7, {}, 45] },
  poiana: { min: 2, pasti: 5, ogni: 60, cibo: CARNE, guanto: 1, r: 550, scappa: .16, nomi: ['Bruna', 'Quercia', 'Nocciola', 'Brando', 'Selva', 'Tosca'], arriva: .55, preda: ['un coniglio selvatico', .45, { carne: 1, pelle: 1 }, 30] },
  allocco: { min: 2, pasti: 5, ogni: 60, cibo: CARNE, guanto: 1, r: 350, scappa: .16, nomi: ['Luna', 'Gufo', 'Silenzio', 'Velluto', 'Eco', 'Ambra'], arriva: .6, preda: ['un topo', .65, {}, 45], notte: 1 },
  pescatore: { min: 2, pasti: 5, ogni: 60, cibo: ['pesce'], guanto: 1, r: 500, scappa: .16, nomi: ['Lario', 'Onda', 'Adda', 'Nettuno', 'Corrente', 'Brivio'], arriva: .5 },
  falco: { min: 3, pasti: 6, ogni: 70, cibo: CARNE, guanto: 1, r: 700, scappa: .2, nomi: ['Dardo', 'Tempesta', 'Ardesia', 'Saetta', 'Federico', 'Maestrale'], arriva: .45, preda: ['un piccione', .6, { carne: 1 }, 30] },
  aquila: { min: 4, pasti: 8, ogni: 80, cibo: CARNE, guanto: 1, r: 1000, scappa: .24, nomi: ['Regina', 'Vetta', 'Aurora', 'Sovrana', 'Monviso', 'Brenta'], arriva: .4, preda: ['una lepre', .65, { carne: 2, pelle: 1 }, 30] },
};
// i compiti: lez: lezioni per impararlo; min: livello per insegnarlo; stanca: quanta energia costa ogni volta; dopo: il compito che deve già conoscere; auto: lo fa da solo, senza comando; di: è solo di quella specie, la sua abilità unica
export const COMPITI = {
  vola: { n: 'Vola in alto e segnala', fa: 'Sale, gira largo e ti segnala tutto quello che vede: persone, pericoli, animali, luoghi. Restano segnati sulla carta.', lez: 2, min: 0, stanca: 18 },
  guardia: { n: 'Fai la guardia', fa: 'Resta in volo sopra di te mentre cammini e grida appena si avvicina qualcuno di pericoloso.', lez: 2, min: 1, stanca: 5 },
  cerca: { n: 'Cerca e porta', fa: 'Fruga nei dintorni e ti porta quello che trova: minuteria che luccica, munizioni, qualcosa da mangiare.', lez: 3, min: 1, stanca: 20, solo: 'sveglio' },
  frecce: { n: 'Riprendi frecce e dardi', fa: 'Va a prendere le frecce e i dardi che hai tirato, entro 60 m, e te li porta uno alla volta.', lez: 2, min: 1, stanca: 2, solo: 'sveglio', dopo: 'cerca', auto: 1 },
  caccia: { n: 'Caccia', fa: 'Si butta in picchiata su una preda e te la porta. Mangia anche lui.', lez: 2, min: 1, stanca: 28, solo: 'preda' },
  distrai: { n: 'Distrai i nemici', fa: 'Si avventa sulla faccia di chi ti insegue o ti cerca: gli fa perdere le tue tracce. Anche nel combattimento.', lez: 3, min: 2, stanca: 15 },
  // le abilità uniche, una per rapace: chi aiuta a pescare, chi a cacciare, chi a vedere lontano
  pesca: { n: 'Tuffo', fa: 'Pesca al posto tuo: si tuffa ad artigli avanti e ti porta un pesce. Serve acqua aperta entro 90 m.', lez: 2, min: 2, stanca: 22, di: 'pescatore' },
  spirito: { n: 'Fermo sulla preda', fa: 'Trova l\'animale selvatico più vicino, entro 160 m, e gli resta sospeso sopra per un minuto. L\'animale si schiaccia a terra e non scappa: hai il tempo di avvicinarti e tirare.', lez: 2, min: 1, stanca: 18, di: 'gheppio' },
  stana: { n: 'Stana la selvaggina', fa: 'Batte basso siepi e boschetti e fa uscire allo scoperto la selvaggina nascosta, a tiro da te.', lez: 2, min: 2, stanca: 26, di: 'poiana' },
  ascolta: { n: 'Ascolta nel buio', fa: 'Di notte sente tutto quello che respira, anche dietro i muri: per un minuto e mezzo vedi segnati animali, persone e chi è nascosto nelle case.', lez: 2, min: 2, stanca: 20, di: 'allocco' },
  occhio: { n: 'Con i suoi occhi', fa: 'Parte come una freccia nella direzione in cui guardi, e tu vedi in diretta quello che vede lui. Segna tutto quello che sorvola.', lez: 3, min: 3, stanca: 24, di: 'falco' },
  vista: { n: 'Vista d\'aquila', fa: 'Sale a mille metri di quota e perlustra un cerchio di 5 km di diametro, con te al centro. Segna pericoli, persone, animali e, di ogni tipo di luogo, i più vicini. Anche con la nebbia, e la zona resta sulla tua carta.', lez: 3, min: 4, stanca: 30, di: 'aquila' },
};
export const puo = (k, c) => COMPITI[c].di ? COMPITI[c].di === k : !COMPITI[c].solo || !!UCCELLI[k][COMPITI[c].solo];
// i numeri dell'abilità, livello per livello (gli stessi scritti in skills.js)
export const quanti = lv => 1 + Math.floor(lv / 2);
export const raggioVolo = (k, lv) => Math.round(UCCELLI[k].r * (1 + .12 * lv) / 10) * 10;
export const raggioGuardia = lv => 70 + 12 * lv;
export const pastiPer = (k, lv) => Math.max(2, UCCELLI[k].pasti - Math.floor(Math.max(0, lv - UCCELLI[k].min) / 2));
export const spavento = (k, lv) => Math.max(.02, UCCELLI[k].scappa - .03 * (lv - UCCELLI[k].min));
export const arriva = (k, lv) => Math.min(.95, UCCELLI[k].arriva + .05 * (lv - UCCELLI[k].min));
export const pTrova = lv => .5 + .08 * lv;
export const pCaccia = (k, lv) => Math.min(.95, UCCELLI[k].preda[1] + .05 * (lv - UCCELLI[k].min));
export const pPesca = lv => Math.min(.95, .6 + .07 * lv), pStana = lv => Math.min(.95, .6 + .07 * lv);
export const raggioOcchio = lv => 900 + 150 * lv, raggioAscolto = lv => 120 + 20 * lv, VISTA_R = 2500, VISTA_H = 1000; // m: l'aquila sale a un chilometro e perlustra un cerchio di 5 km
export const pDistrai = lv => Math.min(.95, .55 + .08 * lv);
export const costo = (c, lv) => COMPITI[c].stanca * (lv >= 5 ? .5 : 1);
export const RIPOSO = 14, FAME = 2.5, PASTO = 35, VIA_DOPO = 24; // energia e sazietà all'ora, sazietà per pasto, ore di digiuno prima che se ne vada

// quello che trova un corvo: le cose che luccicano e quelle che si mangiano
const TROVA = [['viti', 3, 2, 5], ['chiodi', 3, 3, 6], ['batteria', 2, 1, 1], ['ami', 2, 1, 2], ['cucchiaino', 1, 1, 1], ['accendino', .7, 1, 1], ['sigarette', 1.5, 2, 5], ['mun9', 1.2, 1, 3], ['barretta', 1, 1, 1], ['castagne', 1.5, 1, 2], ['bacche', 1.5, 1, 2], ['uova', .8, 1, 1]];
const CITTA = new Set(['viti', 'chiodi', 'batteria', 'accendino', 'sigarette', 'mun9', 'barretta']);
export function trova(paese) { const L = TROVA.map(([k, w, a, b]) => [k, w * (CITTA.has(k) === !!paese ? 1.6 : .5), a, b]); let q = R() * L.reduce((s, l) => s + l[1], 0); const e = L.find(l => (q -= l[1]) <= 0) || L[0]; return [e[0], tra(e[2], e[3])]; }

export const UMORE = { // come ti guarda, man mano che si fida
  corvi: ['Ti studia con un occhio, poi con l\'altro. I corvi riconoscono le facce, e si ricordano chi li tratta bene.', 'Adesso ti aspetta. Saltella un passo più vicino, poi fa finta di niente.', 'Becchetta quasi tra i tuoi piedi e gracchia piano, come se ti parlasse.', 'Prende il cibo dalle dita e lo nasconde sotto una foglia, guardandoti.'],
  rapaci: ['Ti fissa immobile, le penne strette al corpo. Un movimento brusco e se ne va.', 'Ha capito che porti carne. Non ti perde di vista, ma non apre più le ali.', 'Lascia che ti avvicini col guanto teso. Si sporge, strappa un boccone e torna indietro.', 'Sale sul guanto, mangia e ci resta qualche secondo. Senti gli artigli attraverso il cuoio.'],
};
export const DIARIO = { primo: n => `Ho addomesticato un uccello. L'ho chiamato ${n}. Mi segue, mi guarda, aspetta qualcosa da me. Forse posso insegnargli a guardare il mondo da lassù, e a raccontarmelo.`,
  vola: n => `${n} è salito finché non è diventato un punto, e ha girato sopra i campi. Poi è tornato e mi ha fatto capire tutto quello che aveva visto. Non sono più solo a guardarmi intorno.` };

// ---------- il volo in alto ----------
// Sale in cerchio sopra di te, poi una spirale sempre più larga: p da 0 a 1. Vede tutto quello che ha sotto, fino a VEDE volte il raggio
const GIRI = 2.4, LARGO = .74, VEDE = .34;
export const durata = r => 22 + r / 45; // secondi veri di spirale
export function spirale(V, p) { const q = V.R * LARGO * Math.sqrt(V.p0 + (1 - V.p0) * p), a = V.a0 + V.senso * p * GIRI * 6.283; return [V.x0 + Math.cos(a) * q, V.y0 + Math.sin(a) * q]; }
export const inVista = (V, x, y, m) => Math.hypot(m.x - x, m.y - y) < V.R * VEDE && Math.hypot(m.x - V.x0, m.y - V.y0) <= V.R;

// lo schizzo di quello che ha visto: una pagina di quaderno, il nord in alto, tu al centro
// G.linea: il falco è andato dritto fin lì, invece di girare
export function drawSchizzo(c, w, G, MARK) {
  const m = w / 2, s = (m - 16) / G.R; c.fillStyle = '#e4dcc6'; c.fillRect(0, 0, w, w);
  c.strokeStyle = 'rgba(90,75,50,.13)'; c.lineWidth = 1; for (let i = 20; i < w; i += 20) { c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); }
  c.strokeStyle = 'rgba(70,55,35,.5)'; c.setLineDash([5, 5]); for (const q of [.5, 1]) { c.beginPath(); c.arc(m, m, (m - 16) * q, 0, 7); c.stroke(); } c.setLineDash([]);
  c.strokeStyle = 'rgba(40,40,45,.4)'; c.lineWidth = 1.4; c.beginPath(); if (G.linea) { c.moveTo(m, m); c.lineTo(m + (G.linea[0] - G.x0) * s, m + (G.linea[1] - G.y0) * s); } else if (G.a0 !== undefined) for (let i = 0; i <= 160; i++) { const [x, y] = spirale(G, i / 160); c[i ? 'lineTo' : 'moveTo'](m + (x - G.x0) * s, m + (y - G.y0) * s); } c.stroke(); // la strada che ha fatto
  c.font = '600 12px "IBM Plex Sans",sans-serif'; c.textAlign = 'center'; c.fillStyle = '#4a3a22'; c.fillText('N', m, 13); c.font = '11px "IBM Plex Sans",sans-serif'; c.fillText(`${G.R >= 1000 ? String(Math.round(G.R / 100) / 10).replace('.', ',') + ' km' : G.R + ' m'}`, m + (m - 16) * .72, m + (m - 16) * .72 + 14);
  const put = [];
  for (const p of [...G.L].sort((a, b) => (a.c === 'place') - (b.c === 'place'))) {
    const x = m + (p.x - G.x0) * s, y = m + (p.y - G.y0) * s; c.fillStyle = { danger: '#c0301f', people: '#c26a10', animal: '#7a45b5', place: '#2c7a5c' }[p.c] || MARK[p.c][1]; c.beginPath();
    if (p.c === 'danger') { c.moveTo(x, y - 6); c.lineTo(x + 5.5, y + 4); c.lineTo(x - 5.5, y + 4); c.fill(); } else { c.arc(x, y, p.c === 'place' ? 3 : 4.2, 0, 7); c.fill(); }
    const lw = c.measureText(p.n).width, bx = x < w - lw - 14 ? x + 8 : x - 8 - lw; if (put.some(q => Math.abs(q[1] - y) < 12 && bx < q[0] + q[2] + 4 && q[0] < bx + lw + 4)) continue; // i nomi che si accavallano si leggono nell'elenco
    put.push([bx, y, lw]); c.textAlign = 'left'; c.fillText(p.n, bx, y + 4); c.textAlign = 'center';
  }
  c.fillStyle = '#1f5f8f'; c.beginPath(); c.arc(m, m, 5, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke();
}
