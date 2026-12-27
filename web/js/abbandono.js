// Perché il centro di accoglienza è vuoto. Nessuno lo racconta: lo si capisce frugando il centro, un segno alla volta.
// Qui ci sono i segni, le parole e i disegni; quando si trovano lo decide game.js ("IL MISTERO DEL CENTRO").
// st.abb = { v: { id: minuto } i segni trovati, vero: quando hai capito }
//
// Quello che è successo: chi rispondeva alla radio col nome «Fondovalle» vendeva le persone. Il suo cliente, che si firma con un esagono,
// voleva quarantatré dei rifugiati: chi ha un mestiere e i ragazzi con la dose bassa. Il capitano Ferri («Betulla») l'ha scoperto la sera
// prima della consegna, e ha fatto partire tutti a metà cena. Ha avvisato «Vetta» via radio, e Fondovalle ascoltava.
const p = (...L) => L.map(t => `<p>${t}</p>`).join('');
const foglio = (...L) => `<div style="border-left:3px solid var(--rust);padding-left:12px;font-style:italic">${p(...L)}</div>`;

// stanza: quella della pianta dove sta il segno, [quanto da sinistra, quanto dall'alto] da 0 a 1 · letto: accanto a una branda · fuori: la casella nel lotto
// mio: quello che il personaggio scrive nel diario · X: { nome }
export const SEGNI = {
  pentole: { n: 'La cena lasciata a metà', az: 'Guarda i tavoli della mensa', stanza: 'mensa', a: [.5, .5], mio: 'Alla mensa del centro la cena è ancora nei piatti. Si sono alzati tutti insieme, soldati compresi.',
    html: () => p('Quattro pentoloni sui fornelli, la minestra rappresa attorno al mestolo. Sui tavoli le scodelle sono quasi tutte piene. In mezzo alle altre, in fila, ci sono anche le gavette dei soldati.',
      'Sulla lavagna dei turni c\'è scritto «Cena, ore 19». La riga dopo è vuota.', 'Chi scappa per fame si porta via il cibo. Questi si sono alzati a metà cucchiaio, tutti insieme.') },
  nafta: { n: 'I camion svuotati', az: 'Guarda i serbatoi dei camion', fuori: [14, 21], mio: 'I camion del centro sono stati svuotati della nafta per riempire i pullman. Le armi le hanno lasciate apposta: pesavano, e al loro posto ci stavano due persone.',
    html: () => p('I tappi dei serbatoi pendono dalle catenelle. Dentro, niente. Un tubo di gomma arriva fino al piazzale, dove sei macchie scure stanno in fila, alla distanza giusta per sei pullman.',
      'Sulla sponda del cassone qualcuno ha scritto con la vernice:', '<strong>«NIENTE CASSE. OGNI CASSA SONO DUE PERSONE.»</strong>', 'Fucili, razioni, munizioni. Non li hanno dimenticati. Hanno scelto.') },
  cartellini: { n: 'I cartellini dei ragazzi', az: 'Fruga fra i cartellini', stanza: 'infermeria', a: [.45, .6], mio: 'All\'infermeria del centro misuravano per primi i ragazzi sani e chi aveva un mestiere. Sui loro cartellini c\'è un timbro: un esagono.',
    html: () => p('Una scatola di cartellini da appendere al collo. Nome, età, dose assorbita. Quelli dei ragazzi con la dose più bassa hanno un timbro in più: un esagono vuoto, senza una parola.', 'In fondo alla scatola c\'è un foglio scritto di fretta:') +
      foglio('«Mi ordinano di misurare prima i ragazzi sani, e chi sa fare un mestiere: medici, meccanici, elettricisti. I malati dopo. Ho chiesto a cosa serve. Non mi hanno risposto. Non è così che si fa in un ospedale. È così che si fa al mercato.»') },
  ordine: { n: 'La lista dei quarantatré', az: 'Leggi i fogli sulla scrivania', stanza: 'ufficio', a: [.5, 1], mio: 'Una lista battuta a macchina: quarantatré nomi da consegnare all\'alba a gente senza divisa. Ci sono anche i miei. L\'ordine è firmato Fondovalle, e il Comando non ne sapeva niente.',
    html: () => p('Due fogli sotto il tampone. Il primo è battuto a macchina. Dove dovrebbe esserci lo stemma c\'è un esagono.') +
      foglio('«Quarantatré persone, come da elenco. Ritiro ore 5, con mezzi del destinatario. Nessuna divisa presente alla consegna. In cambio: viveri per novanta giorni. Firmato: Fondovalle.»') +
      p('Scorri i nomi. Li trovi a metà pagina: i tuoi, uno sotto l\'altro.', 'Il secondo foglio è scritto a mano, con la penna che quasi buca la carta:') +
      foglio('«Ho chiamato il Comando su un\'altra rete. Non hanno ordinato nessun ritiro. Dicono che Fondovalle non dà ordini a nessuno: passa le chiamate.»') },
  messaggio: { n: 'Il foglio sotto la branda', az: 'Cerca la branda dei tuoi', stanza: 'atrio', letto: 1, a: [.5, .5], mio: 'Sotto una branda del centro c\'era un foglio dei miei. Legano un nastro rosso dove si fermano. Un nodo: stanno bene. Due nodi: non fidarsi di nessuno.',
    html: X => p('Le brande sono divise per paese, col gesso sul pavimento. Quando trovi il nome del tuo ti inginocchi e passi la mano sotto le reti, una per una. Alla quarta le dita toccano della carta.', 'È la stessa matita del biglietto di casa.') +
      foglio(`«${X.nome}, se leggi qui eravamo a un passo. Ci portano via adesso, di corsa, con il piatto davanti. Un capitano ci ha fatto togliere i cartellini ai ragazzi e ci ha detto di non dire a nessuno che lavoro facciamo. Non so di chi ha paura. So che ha paura per noi.`,
        'Ho trovato un nastro rosso. Ne lego un pezzo dove ci fermiamo. Un nodo: stiamo bene. Due nodi: non fidarti di nessuno.', 'Il più piccolo vuole che scriva che non ha pianto. Ti aspettiamo.»') },
  gomme: { n: 'Chi è arrivato dopo', az: 'Guarda le tracce al cancello', fuori: [14, 27], mio: 'Dopo i pullman, al centro è arrivato qualcun altro: tre mezzi, dal cancello, buttando giù le transenne. Cercavano quarantatré persone e non le hanno trovate.',
    html: () => p('Sopra le tracce larghe dei pullman ce ne sono altre, più strette. Tre mezzi, tutti uguali. Queste però entrano. E le transenne sono cadute verso l\'interno.',
      'Sul cemento qualcuno ha spruzzato un esagono bianco e un numero: <strong>43</strong>. Poi ci ha tirato sopra una riga, con tanta rabbia che la vernice è schizzata fin sui sacchi di sabbia.', 'Gli ultimi ad andarsene da qui non sono stati i soldati. È venuto qualcuno a prendere delle persone, e ha trovato il posto vuoto.') },
  quaderno: { n: 'Il quaderno del capitano', az: 'Leggi il quaderno', stanza: 'armeria', a: [.5, .5], mio: 'Ho letto il quaderno del capitano Ferri. Vendevano le persone in cambio di viveri. Lui ha fatto partire tutti ed è rimasto da solo ad aspettare quelli dell\'esagono.',
    html: () => p('Un quaderno a quadretti, aperto sopra una cassa. Sulla copertina: «Cap. Ferri. Betulla».') +
      foglio('«Prima sera. Trecento persone, coperte per la metà.»', '«Fondovalle, alla radio, chiede età, mestieri, dosi. Gliele do. Penso che serva a trovare i medici.»',
        '«È arrivata la lista. Quarantatré nomi in cambio di viveri. Li stanno comprando. E le etichette gliele ho fatte io.»',
        '«Non consegno nessuno. La nafta dei camion va nei pullman. Partono tutti, adesso. Le armi restano, pesano troppo. I miei uomini salgono con loro, senza divisa. Ho avvisato Vetta sulla rete alta. Quando ho chiuso ho sentito uno scatto in cuffia. Su quella rete eravamo in tre.»',
        '«Io resto. Qualcuno deve fargli perdere un\'ora.»') + p('Dopo non c\'è scritto più niente. Sul pavimento un bossolo, e delle gocce scure che vanno verso la porta.') },
};
export const TOT = Object.keys(SEGNI).length, SERVONO = 5; // il quaderno, da solo, basta
export const trovati = s => Object.keys(s.abb?.v || {}).filter(k => SEGNI[k]);
export const capito = s => !!s.abb?.v.quaderno || trovati(s).length >= SERVONO;
export const VERITA = {
  titolo: 'Perché non c\'è più nessuno',
  html: s => p('Rimetti in fila i pezzi, e stavolta stanno insieme.', 'I soldati non sono scappati. Qualcuno, dietro una voce alla radio che si fa chiamare <strong>Fondovalle</strong>, vendeva la gente del centro: chi sa fare un mestiere, e i ragazzi sani. Quarantatré persone, da consegnare all\'alba a uomini che si firmano con un <strong>esagono</strong>. I tuoi erano sulla lista.',
    `Un capitano se n'è accorto in tempo. Ha svuotato i camion, ha lasciato qui armi e viveri per fare posto alle persone, e ha messo tutti sui pullman a metà cena. ${s.abb.v.quaderno ? 'Poi è rimasto ad aspettarli, da solo.' : 'Quando gli altri sono arrivati, la collina era vuota.'}`,
    `Il centro non è stato abbandonato. <strong>È stato salvato.</strong> ${s.abb.v.quaderno ? 'Ma Fondovalle ascoltava, e sa dove andavano.' : 'Ma chi ha comprato quella lista la sta ancora cercando.'}`) +
    '<p class="need">I pullman sono andati a nord, e non sei più l\'unico a cercarli. Il capitano era ferito, o nascosto: se è ancora vivo non può essere lontano. Tieni gli occhi aperti quando passi vicino alle case.</p>',
  diario: 'Adesso so perché il centro è vuoto. Una voce alla radio, «Fondovalle», vendeva le persone a gente che si firma con un esagono. Un capitano ha fatto fuggire tutti la sera prima della consegna. I miei erano sulla lista, e quelli li stanno ancora cercando.',
};
const nOf = s => trovati(s).length;
export const DUBBIO = 'Continuo a pensare al centro di accoglienza. Un esercito che scappa si porta via i fucili. Lì li ha lasciati tutti, con la cena ancora nei piatti. Perché?';
export const conto = s => `Hai trovato ${nOf(s) === 1 ? 'un segno' : `${nOf(s)} segni`} su ${TOT}.`;
export function diarioHtml(s, esc) { // nella scheda «La tua famiglia»
  if (!s.centro && !s.centroSeen) return '';
  const T = trovati(s);
  return `<h4>Perché il centro è vuoto?</h4>${s.abb?.vero ? `<p>${esc(VERITA.diario)}</p>` : `<p class="k">${T.length ? conto(s) : 'I soldati hanno lasciato armi, viveri e camion.'} La risposta è ancora là, fra il capannone e il piazzale.</p>`}${T.length ? `<ul>${T.map(k => `<li><strong>${esc(SEGNI[k].n)}.</strong> ${esc(SEGNI[k].mio)}</li>`).join('')}</ul>` : ''}`;
}

// ---------- disegno ----------
export function esagono(c, x, y, r, col = '#e9e6dc') {
  c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; c[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); }
  c.closePath(); c.strokeStyle = col; c.lineWidth = r * .2; c.lineJoin = 'round'; c.stroke();
}
// per terra nel piazzale: le macchie di nafta, le gomme strette, l'esagono. (X, Y): l'angolo del lotto sullo schermo
export function drawPiazzale(c, X, Y, s, neve) {
  c.save(); c.translate(X, Y); c.globalAlpha = 1 - neve * .75;
  c.fillStyle = 'rgba(18,15,12,.5)'; for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse((13.3 + (k % 2) * 3.4) * s, (16.5 + (k >> 1) * 3.6) * s, s * .75, s * .42, k, 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(25,22,18,.42)'; c.lineWidth = s * .16; c.setLineDash([s * .16, s * .1]);
  for (const [x, d] of [[12.6, -1.4], [14.6, .1], [16.4, 1.5]]) for (const w of [0, .85]) { c.beginPath(); c.moveTo((x + w) * s, 30 * s); c.quadraticCurveTo((x + w) * s, 25 * s, (x + w + d) * s, 23 * s); c.stroke(); }
  c.setLineDash([]); esagono(c, 15 * s, 25.2 * s, s * .85); c.fillStyle = '#e9e6dc'; c.font = `700 ${s * .8}px "Special Elite",monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('43', 15 * s, 25.25 * s);
  c.strokeStyle = '#e9e6dc'; c.lineWidth = s * .12; c.beginPath(); c.moveTo(13.7 * s, 25.7 * s); c.lineTo(16.4 * s, 24.7 * s); c.stroke(); c.restore();
}
