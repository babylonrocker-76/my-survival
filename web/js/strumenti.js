// Chitarra classica e armonica a bocca. I brani sono di due tipi:
// - registrazioni vere di musicisti (rec: un file di web/audio/strumenti/), di canzoni tradizionali e classiche di pubblico dominio;
// - melodie originali, scritte per il gioco, suonate con note registrate una per una da strumenti veri (NOTE).
// Autori e licenze stanno in web/audio/CREDITI.md. Se un file non si carica resta il suono sintetico: la chitarra è una corda pizzicata simulata (Karplus-Strong) dentro una cassa; l'armonica sono ance ricche di armoniche,
// con il soffio, il vibrato della mano e le note «piegate».
// Qui non c'è niente dello stato del gioco: solo dati, note e suono. Chi suona, quando e con quali effetti sta in game.js.

// r: raggio in metri entro cui ti sentono
export const PLAY = {
  chitarra: { n: 'Chitarra classica', art: 'la chitarra', con: 'con la chitarra', r: 14 },
  armonica: { n: 'Armonica a bocca', art: 'l\'armonica', con: 'con l\'armonica', r: 20 },
};
// accordi di chitarra, dalla corda più bassa alla più alta (note MIDI)
const CH = {
  Am: [45, 52, 57, 60, 64], A: [45, 52, 57, 61, 64], E: [40, 47, 52, 56, 59], Em: [40, 47, 52, 55, 59], C: [48, 52, 55, 60, 64], G: [43, 50, 55, 59, 62],
  Dm: [50, 57, 62, 65], D: [50, 57, 62, 66], F: [41, 48, 53, 57, 60], Bm: [47, 54, 59, 62], Fsm: [42, 49, 54, 57, 61], B7: [47, 51, 57, 59], Gm: [43, 50, 55, 58, 62], Bb: [46, 53, 58, 62],
};
// accompagnamento: [battito, corda dell'accordo (0 = basso), forza]. La corda più alta manca apposta: lì c'è la melodia
const PAT = {
  valzer: [[0, 0, .8], [.5, 1, .4], [1, 2, .45], [1.5, 3, .4], [2, 2, .45], [2.5, 1, .35]],
  ballata: [[0, 0, .8], [.5, 2, .4], [1, 3, .42], [1.5, 2, .38], [2, 1, .6], [2.5, 2, .4], [3, 3, .42], [3.5, 2, .38]],
  culla: [[0, 0, .7], [1, 2, .35], [2, 3, .35]],
  galoppo: [0, 1, 2, 3].flatMap(b => [[b, b % 2, b % 2 ? .55 : .8], [b + .5, 2, .34], [b + .75, 3, .38]]), // lungo, corto corto: gli zoccoli
  duello: [[0, 0, .85], [1, 2, .4], [1 + 1 / 3, 1, .3], [1 + 2 / 3, 2, .34], [2, 0, .7], [3, 2, .4], [3 + 1 / 3, 1, .3], [3 + 2 / 3, 2, .34]],
};
// rec, len: la registrazione e quanto dura in secondi. bars: battute «accordo|note», note = altezza:durata in battiti, - pausa, + insieme, ~ nota piegata
export const MELODIES = {
  corde: { ins: 'chitarra', n: 'Qualche nota', bpm: 66, beats: 4, d: 'Le corde a vuoto, un dito alla volta. Non è ancora una canzone.', bars: [
    'Em|E2:1.5 A2:1.5 -:1', 'Em|D3:1.5 G3:1.5 -:1', 'Em|B3:1 E4:2 -:1', 'Em|E4:1 F4:1 G4:1 -:1', 'Em|E4:1 F4:1 G#4:.5 G4:1.5', 'Em|-:2 C4:1 D4:1', 'Em|E4:1 D4:1 C4:2', 'Em|-:1 E3+B3+E4:3'] },
  // registrazioni vere
  carulli: { ins: 'chitarra', n: 'Valzer di Carulli', rec: 'carulli', len: 34.1, d: 'Un valzer facile dell\'Ottocento, da un metodo per principianti. La tua prima canzone intera.' },
  spagnola: { ins: 'chitarra', n: 'Sera spagnola', rec: 'spagnola', len: 35.0, d: 'Accordi sciolti, senza fretta, da suonare a memoria.' },
  green: { ins: 'chitarra', n: 'Greensleeves', rec: 'green', len: 98.4, d: 'Un\'aria inglese di cinquecento anni fa, triste e bellissima.' },
  sor: { ins: 'chitarra', n: 'Studio in si minore', rec: 'sor', len: 51.1, d: 'Di Fernando Sor. Poche note che si tengono per mano.' },
  scarborough: { ins: 'chitarra', n: 'Scarborough Fair', rec: 'scarborough', len: 148.3, d: 'Una ballata antica: erbe, promesse impossibili e un amore lontano.' },
  vacas: { ins: 'chitarra', n: 'Guárdame las vacas', rec: 'vacas', len: 84.6, d: 'Spagna, Cinquecento: variazioni che corrono sopra gli stessi quattro accordi.' },
  lagrima: { ins: 'chitarra', n: 'Lágrima', rec: 'lagrima', len: 158.8, d: 'Di Francisco Tárrega. Una lacrima, prima in maggiore e poi in minore.' },
  canarios: { ins: 'chitarra', n: 'Canarios', rec: 'canarios', len: 69.2, d: 'Una danza barocca veloce, tutta salti e ritmo. Da maestro.' },
  note: { ins: 'armonica', n: 'Qualche nota', rec: 'prime-note', len: 41.3, d: 'Soffi, aspiri, cerchi dove stanno le note. Non è ancora una canzone.' },
  stellina: { ins: 'armonica', n: 'Brilla brilla la stellina', rec: 'stellina', len: 30.0, d: 'La prima canzone intera. La conoscono tutti i bambini.' },
  duello: { ins: 'armonica', n: 'Prima del duello', rec: 'duello', len: 22.7, d: 'Western. Poche note lunghe, da lontano, e poi il silenzio.' },
  grace: { ins: 'armonica', n: 'Amazing Grace', rec: 'grace', len: 49.7, d: 'Un inno di due secoli fa, lento, da suonare a occhi chiusi.' },
  prateria: { ins: 'armonica', n: 'La prateria', rec: 'prateria', len: 20.3, d: 'Western. Un tema aperto, da carovana in cammino.' },
  lamento: { ins: 'armonica', n: 'Lamento', rec: 'lamento', len: 27.4, d: 'Note piegate e tenute a lungo, che non sanno dove andare.' },
  blues: { ins: 'armonica', n: 'Blues in tasca', rec: 'blues', len: 35.1, d: 'Un blues vero, con il fiato che batte il tempo.' },
  sera: { ins: 'armonica', n: 'Sera in cortile', rec: 'sera', len: 66.2, d: 'Improvvisi, ti fermi, riparti. Come viene.' },
  jam: { ins: 'armonica', n: 'Blues senza fine', rec: 'jam', len: 129.9, d: 'Due minuti di blues tirato, senza riprendere fiato. Da maestro.' },
  // melodie originali
  neve: { ins: 'chitarra', n: 'Neve sul davanzale', bpm: 100, beats: 3, pat: 'valzer', d: 'Un valzer lento in la minore: una finestra, l\'inverno, nessuno per strada.', bars: [
    'Am|E5:2 D5:1', 'Am|C5:3', 'Dm|F5:2 E5:1', 'Dm|D5:3', 'G|D5:2 C5:1', 'G|B4:2 D5:1', 'C|E5:3', 'C|-:1 G4:1 C5:1',
    'F|A5:2 G5:1', 'F|F5:2 E5:1', 'Dm|D5:2 F5:1', 'Am|E5:3', 'Dm|D5:1 C5:1 B4:1', 'E|B4:2 G#4:1', 'Am|A4:3', 'Am|-:3'] },
  strada: { ins: 'chitarra', n: 'La strada di casa', bpm: 104, beats: 4, pat: 'ballata', d: 'Una ballata serena, da suonare guardando verso casa.', bars: [
    'C|E5:1.5 D5:.5 C5:1 G4:1', 'G|D5:2 B4:1 D5:1', 'Am|C5:1.5 B4:.5 A4:1 C5:1', 'Em|B4:3 G4:1', 'F|A4:1 C5:1 F5:1 E5:1', 'C|E5:2 G5:2', 'Dm|F5:1.5 E5:.5 D5:1 A4:1', 'G|B4:1 D5:1 G5:2',
    'C|G5:1.5 E5:.5 C5:1 E5:1', 'G|D5:1 B4:1 G4:2', 'Am|A4:1 C5:1 E5:1 A5:1', 'Em|G5:3 E5:1', 'F|F5:1 E5:1 D5:1 C5:1', 'C|E5:3 C5:1', 'G|D5:1 E5:.5 D5:.5 B4:1 G4:1', 'C|C5:4'] },
  ninna: { ins: 'chitarra', n: 'Ninna nanna per chi manca', bpm: 78, beats: 3, pat: 'culla', d: 'Piano, quasi solo sottovoce. La cantavi ai tuoi figli, senza parole.', bars: [
    'D|F#5:2 E5:1', 'A|E5:1 C#5:2', 'Bm|D5:2 F#5:1', 'Fsm|C#5:3', 'G|B4:1 D5:1 G5:1', 'D|F#5:2 D5:1', 'Em|E5:1 F#5:1 G5:1', 'A|E5:3',
    'D|A5:2 F#5:1', 'A|E5:1 A5:2', 'Bm|B5:1 A5:1 F#5:1', 'G|G5:3', 'Em|G5:1 F#5:1 E5:1', 'A|C#5:1 D5:1 E5:1', 'D|D5:3', 'D|-:3'] },
  brace: { ins: 'chitarra', n: 'Brace', bpm: 126, beats: 4, strum: true, d: 'Sangue spagnolo: accordi battuti e scale veloci, per scaldare le dita.', bars: [
    'Am|A4:.5 B4:.5 C5:.5 D5:.5 E5:2', 'G|D5:.5 C5:.5 B4:.5 C5:.5 D5:2', 'F|C5:.5 B4:.5 A4:.5 B4:.5 C5:2', 'E|B4:.5 A4:.5 G#4:.5 A4:.5 B4:2',
    'Am|E5:.5 F5:.5 E5:.5 D5:.5 C5:1 E5:1', 'G|D5:.5 E5:.5 D5:.5 C5:.5 B4:1 D5:1', 'F|C5:.5 D5:.5 C5:.5 B4:.5 A4:1 C5:1', 'E|B4:1 G#4:1 E4:2',
    'Dm|F5:1 E5:.5 D5:.5 A5:2', 'Am|E5:1 D5:.5 C5:.5 A4:2', 'E|G#4:.5 A4:.5 B4:.5 C5:.5 D5:1 B4:1', 'Am|C5:1 B4:.5 A4:.5 E5:2',
    'F|F5:.5 E5:.5 D5:.5 C5:.5 A4:1 C5:1', 'E|B4:.5 C5:.5 B4:.5 A4:.5 G#4:1 B4:1', 'Am|A4:2 E5:1 A5:1', 'Am|A4:4'] },
  luce: { ins: 'chitarra', n: 'Quando torna la luce', bpm: 66, beats: 3, trem: true, d: 'Tutta in tremolo, difficile. Comincia al buio, in mi minore, e finisce in maggiore.', bars: [
    'Em|B4:2 E5:1', 'Em|G5:2 F#5:1', 'Am|E5:2 C5:1', 'Am|A4:3', 'D|F#5:2 A5:1', 'D|F#5:1 E5:1 D5:1', 'G|B4:1 D5:1 G5:1', 'G|G5:3',
    'C|E5:2 G5:1', 'C|C5:3', 'Am|C5:1 E5:1 A5:1', 'B7|F#5:2 D#5:1', 'E|E5:2 G#5:1', 'E|B5:3', 'A|A5:2 E5:1', 'E|E5:3'] },

  vento: { ins: 'armonica', n: 'Vento del fiume', bpm: 88, beats: 3, d: 'Un\'aria di fiume, lenta e larga. Sembra vecchia di cent\'anni.', bars: [
    'D5:2 B4:1', 'G4:3', 'A4:1 B4:1 C5:1', 'B4:3', 'D5:2 E5:1', 'D5:1 B4:2', 'A4:1 B4:1 A4:1', 'D4+F#4:3',
    'G4:1 A4:1 B4:1', 'D5:2 G5:1', 'E5~:2 D5:1', 'B4:3', 'C5:1 B4:1 A4:1', 'B4:1 G4:1 E4:1', 'A4:2 F#4:1', 'D4+G4:3'] },
  binario: { ins: 'armonica', n: 'Binario morto', bpm: 112, beats: 4, d: 'Il treno fatto con il fiato: parte, fischia, si allontana. Qui non ne passano più.', bars: [
    '%% %%', '%% %%', 'D5~:2 F5:1 D5:1', '%% %%', 'A#4~:1 G4:1 %%', 'F5~:1.5 D5:.5 A#4:1 G4:1', '%% %%', 'B4+D5+G5:3 -:1',
    '%% %%', 'G5~:1 F5:1 D5~:2', 'C5:1 A#4:.5 G4:.5 %%', '%% %%', 'D5~:1 D5~:1 A#4:1 G4:1', 'B4+D5+G5:1.5 B4+D5+G5:2.5', '%% %%', 'G4+B4+D5:4'] },
  ballo: { ins: 'armonica', n: 'Ballo in cascina', bpm: 126, beats: 4, d: 'Una polca da aia: il piede batte da solo.', bars: [
    'G4:.5 C5:.5 E5:.5 C5:.5 G5:1 E5:1', 'F5:.5 E5:.5 D5:.5 E5:.5 F5:1 D5:1', 'G4:.5 B4:.5 D5:.5 B4:.5 F5:1 D5:1', 'E5:.5 F5:.5 E5:.5 D5:.5 C5:1 G4:1',
    'G4:.5 C5:.5 E5:.5 C5:.5 G5:1 E5:1', 'F5:.5 E5:.5 D5:.5 E5:.5 F5:1 D5:1', 'G4:.5 B4:.5 D5:.5 F5:.5 E5:.5 D5:.5 B4:1', 'C5+E5:1 G4+C5:1 C5+E5:2',
    'A5:.5 G5:.5 F5:.5 A5:.5 G5:1 E5:1', 'F5:.5 E5:.5 D5:.5 F5:.5 E5:1 C5:1', 'D5:.5 E5:.5 F5:.5 D5:.5 B4:1 G4:1', 'C5:.5 D5:.5 E5:.5 F5:.5 G5:2',
    'A5:.5 G5:.5 F5:.5 A5:.5 G5:1 E5:1', 'F5:.5 E5:.5 D5:.5 F5:.5 E5:1 C5:1', 'D5:.5 G4:.5 B4:.5 D5:.5 F5:1 B4:1', 'C5+E5:1 G4+B4:1 E4+G4+C5:2'] },
  turno: { ins: 'armonica', n: 'L\'ultimo turno', bpm: 74, beats: 4, d: 'Un blues lento, dodici battute: la fabbrica chiusa, la nebbia, le note che si piegano.', bars: [
    'G4:1 A#4~:1 C5:.5 C#5:.5 D5:1', 'F5~:2 D5:1 A#4:1', 'G4:2 -:1 D4:1', 'G4:1 A#4:.5 G4:.5 F4~:1 D4:1', 'C5~:1.5 D#5:.5 C5:1 A#4:1', 'C5:1 A#4:.5 G4:.5 F4:1 G4:1',
    'G4:3 -:1', 'D5~:1 D5~:1 F5:1 D5:1', 'D5~:2 C5:1 A4:1', 'C5~:2 A#4:1 G4:1', 'G4:1 A#4~:1 C5:.5 A#4:.5 G4:1', 'G4+B4+D5:4'] },
  stella: { ins: 'armonica', n: 'Stella fissa', bpm: 68, beats: 4, d: 'Quasi un inno, tutto a due voci. Per le notti in cui il cielo si apre.', bars: [
    'E4+G4:2 G4+C5:2', 'F4+A4:3 G4+B4:1', 'G4+C5:2 C5+E5:2', 'B4+D5:4', 'C5+E5:1 D5+F5:1 E5+G5:2', 'D5+F5:1 C5+E5:1 A4+D5:2',
    'A4+C5:2 F4+A4:1 G4+B4:1', 'G4+C5:2 E4+G4:2', 'F4+A4:1 A4+C5:1 C5+F5:2', 'C5+E5:2 G4+C5:2', 'F4+A4:1 A4+D5:1 G4+B4:2', 'E4+G4+C5:4'] },
  // brani western, originali anche questi
  polvere: { ins: 'chitarra', n: 'Polvere sulla provinciale', bpm: 112, beats: 4, pat: 'galoppo', d: 'Western. Un cavallo al trotto sotto le corde, e la strada dritta fino all\'orizzonte.', bars: [
    'Em|B4:1.5 E5:.5 G5:2', 'D|F#5:1.5 E5:.5 D5:2', 'C|E5:1 G5:1 E5:1 C5:1', 'B7|B4:3 -:1', 'Em|E5:1.5 F#5:.5 G5:1 B5:1', 'D|A5:2 F#5:1 D5:1', 'Am|C5:1 E5:1 A5:1 G5:1', 'B7|F#5:4',
    'G|G5:1.5 A5:.5 B5:2', 'D|A5:1 F#5:1 D5:2', 'Am|E5:1.5 D5:.5 C5:1 A4:1', 'Em|B4:3 E5:1', 'C|G5:1 E5:1 C5:1 E5:1', 'B7|D#5:1 F#5:1 B5:2', 'Em|G5:1 F#5:.5 D#5:.5 E5:2', 'Em|E5:4'] },
  ombre: { ins: 'chitarra', n: 'Due ombre a mezzogiorno', bpm: 76, beats: 4, pat: 'duello', d: 'Western. Un duello lento: due uomini fermi, una piazza vuota, nessuno che respira.', bars: [
    'Dm|A4:3 D5:1', 'Dm|F5:2 E5:1 D5:1', 'Gm|D5:3 A#4:1', 'A|C#5:4', 'Dm|D5:1 E5:1 F5:2', 'Bb|F5:2 D5:1 F5:1', 'Gm|G5:3 F5:1', 'A|E5:4',
    'F|A5:3 F5:1', 'C|G5:2 E5:1 C5:1', 'Bb|D5:1.5 F5:.5 A#5:2', 'A|A5:3 G5:1', 'Dm|F5:1.5 E5:.5 D5:2', 'Gm|A#4:1 D5:1 G5:1 F5:1', 'A|E5:2 C#5:2', 'Dm|D5:4'] },
  diligenza: { ins: 'chitarra', n: 'La diligenza non si ferma', bpm: 138, beats: 4, pat: 'galoppo', d: 'Western. Al galoppo, con le dita che corrono: guai a perdere le redini.', bars: [
    'Am|A4:.5 C5:.5 E5:1 E5:.5 D5:.5 C5:1', 'G|B4:.5 D5:.5 G5:1 D5:2', 'F|A4:.5 C5:.5 F5:1 F5:.5 E5:.5 D5:1', 'E|E5:3 B4:1',
    'Am|E5:.5 E5:.25 E5:.25 A5:1 G5:.5 F5:.5 E5:1', 'G|D5:.5 D5:.25 D5:.25 G5:1 F5:.5 E5:.5 D5:1', 'F|C5:.5 C5:.25 C5:.25 F5:1 E5:.5 D5:.5 C5:1', 'E|B4:1 D5:1 G#4:2',
    'C|G5:1.5 E5:.5 C5:1 G5:1', 'G|D5:1.5 B4:.5 G4:1 D5:1', 'Dm|F5:1 A5:1 F5:1 D5:1', 'Am|E5:3 C5:1',
    'F|A5:.5 G5:.5 F5:.5 E5:.5 F5:1 C5:1', 'E|E5:.5 F5:.5 E5:.5 D5:.5 B4:1 G#4:1', 'Am|A4:.5 B4:.5 C5:.5 E5:.5 A5:2', 'Am|A4:4'] },
  sole: { ins: 'chitarra', n: 'L\'ultimo sole', bpm: 72, beats: 3, trem: true, d: 'Western. Tutta in tremolo, larga come una pianura: qualcuno se ne va a cavallo e non si volta.', bars: [
    'Am|A4:1 E5:2', 'F|C5:1 F5:1 A5:1', 'C|G5:2 E5:1', 'G|D5:3', 'Am|E5:1 C5:1 A5:1', 'F|A5:2 G5:1', 'Dm|F5:1 E5:1 D5:1', 'E|E5:3',
    'F|A5:2 C6:1', 'G|B5:2 G5:1', 'C|G5:1 E5:1 C6:1', 'Am|A5:3', 'Dm|F5:1 A5:1 D6:1', 'E|B5:2 G#5:1', 'Am|C6:1 B5:1 E5:1', 'A|A5:3'] },
  forestiero: { ins: 'armonica', n: 'Il forestiero', bpm: 66, beats: 4, d: 'Western. Note lunghe e piegate: uno arriva da lontano e nessuno gli chiede il nome.', bars: [
    'E5~:3 C5:1', 'D5:1 C5:.5 B4:.5 A4:2', 'A4:1 C5:1 G5~:2', 'E5:4', 'F5~:2 E5:.5 D5:.5 C5:1', 'D5:1 F5:1 A5~:2',
    'G5:1 E5:.5 D5:.5 B4:2', 'A4:3 -:1', 'A5~:3 G5:1', 'E5:1.5 D5:.5 C5:2', 'D5~:1 F5:1 E5:1 B4:1', 'A4+E5:4'] },
  ovest: { ins: 'armonica', n: 'Al trotto verso ovest', bpm: 120, beats: 4, d: 'Western. Gli zoccoli li fai con il fiato, e fra uno e l\'altro canti.', bars: [
    '&& &&', 'B4:1 E5:1 G5~:2', 'F#5:.5 E5:.5 D5:1 &&', 'A4:1 D5:1 F#5~:2', 'E5:1 B4:1 &&', 'G5:1 A5:1 B5~:2', 'A5:.5 G5:.5 F#5:1 &&', 'E5:1 G5:.5 F#5:.5 D5:1 B4:1',
    'E5:2 &&', 'D5:1.5 E5:.5 G5:2', 'C5:1.5 D5:.5 E5:1 G5:1', 'B4:1 D5:1 F#5~:2', 'E5:1 D5:.5 B4:.5 &&', 'G4:1 A4:1 B4:1 D5:1', 'E4+B4:1 D4+A4:1 E4+B4:2', 'E4+G4+B4:4'] },
  passi: { ins: 'armonica', n: 'Tre passi nella polvere', bpm: 58, beats: 4, d: 'Western. La resa dei conti: contano più i silenzi delle note.', bars: [
    'D5~:2 -:2', 'D5:.5 F5:.5 A5~:2 -:1', 'G5:1 F5:.5 E5:.5 C#5+E5:2', 'D5+F5:3 -:1', 'A#4~:1 D5:1 G5~:2', 'F5:1 E5:1 C5+F5:2',
    'E5:1 G5:1 A#5~:2', 'A5:3 -:1', 'D5:.5 F5:.5 A5:1 C6~:2', 'A#5:1 A5:.5 G5:.5 D5+F5:2', 'E5~:1 G5:1 C#5+E5:2', 'A4+D5:4'] },
  titoli: { ins: 'armonica', n: 'Titoli di coda', bpm: 72, beats: 4, d: 'Western. Il gran finale a due voci: lo schermo si allarga, la musica sale, si accendono le luci.', bars: [
    'D5:1 G5:1 B5~:2', 'A5:1.5 G5:.5 D5+F#5:2', 'E5+G5:1.5 D5:.5 C5+E5:2', 'D5+F#5:3 D5:1', 'B4+G5:1 D5+A5:1 G5+B5:2', 'G5+C6:1.5 B5:.5 E5+A5:2',
    'G5:1 E5:1 C5+A5:1 D5+F#5:1', 'B4+G5:3 -:1', 'E5+B5~:2 D5+A5:1 B4+G5:1', 'C5+E5:1 E5+G5:1 G5+C6:2', 'G5+B5:1 D5+G5:1 D5+F#5:2', 'B4+D5+G5:4'] },
};
const CHUG = 'D4+G4:.5 D4+G4:.25 B3+D4:.25 D4+G4:.5 D4+G4:.25 B3+D4:.25'; // il treno: due battiti di accordi soffiati
const TROT = 'E4+B4:.5 E4+B4:.25 E4+B4:.25 E4+G4:.5 E4+G4:.25 E4+G4:.25'; // gli zoccoli: lungo, corto corto
// si impara suonando: le ore di pratica con quello strumento che servono per ogni brano. All'inizio qualche nota, poi una canzone, poi sempre di più
const ORE = {
  corde: 0, carulli: .5, neve: 1, spagnola: 2, strada: 3, green: 4, ninna: 5, polvere: 6, sor: 7, brace: 8, scarborough: 9, ombre: 10, vacas: 11, luce: 12, diligenza: 13, lagrima: 14, sole: 16, canarios: 18,
  note: 0, stellina: .5, vento: 1, duello: 2, binario: 3, grace: 4, ballo: 5, forestiero: 6, prateria: 7, lamento: 8, turno: 9, stella: 10, ovest: 11, blues: 12, passi: 13, sera: 14, titoli: 16, jam: 18,
};
for (const id in MELODIES) MELODIES[id].ore = ORE[id];
export const melodiesOf = ins => Object.entries(MELODIES).filter(([, m]) => m.ins === ins).map(([id, m]) => ({ id, ...m })).sort((a, b) => a.ore - b.ore);
export const lenOf = id => MELODIES[id].len || score(id).len;
const ST = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const midi = s => { const m = /^([A-G])(#?)(\d)$/.exec(s); if (!m) throw new Error('nota: ' + s); return 12 * (+m[3] + 1) + ST[m[1]] + (m[2] ? 1 : 0); };
// una melodia come elenco di note [{ t, d (secondi), m, v, bend }] in ordine di tempo, e quanto dura
export function score(id) {
  const M = MELODIES[id], q = 60 / M.bpm, out = [], put = (b, d, m, v, bend) => out.push({ t: b * q, d: d * q, m, v, bend });
  M.bars.forEach((bar, i) => {
    const b0 = i * M.beats, [ch, notes] = M.ins === 'chitarra' ? bar.split('|') : [null, bar.replaceAll('%%', CHUG).replaceAll('&&', TROT)], C = CH[ch];
    if (M.pat) for (const [b, s, v] of PAT[M.pat]) put(b0 + b, 2, C[Math.min(s, C.length - 1)], v * .7);
    if (M.strum) for (const [b, up, v] of [[0, 0, .6], [1, 0, .32], [1.5, 1, .28], [2, 0, .5], [2.5, 1, .28], [3, 0, .4], [3.5, 1, .3]]) (up ? C.slice(1).reverse() : C).forEach((m, k) => put(b0 + b + k * .028, .9, m, v * .55));
    let b = b0;
    for (const tok of notes.trim().split(/\s+/)) {
      const [p, len] = tok.split(':'), d = +len, bend = p.endsWith('~');
      if (p !== '-') for (const nm of p.replace('~', '').split('+')) {
        const m = midi(nm);
        if (M.trem) for (let k = 0; k < d; k++) { for (const s of [1, 2, 3]) put(b + k + s / 4, .6, m, .42 + (s === 1 ? .08 : 0)); put(b + k, 1.5, C[[0, 2, 1][(b + k - b0) % 3]], .6); } // il pollice sul battito, tre note rapide sopra
        else put(b, d, m, M.ins === 'chitarra' ? .85 : d < .5 ? .5 : .75, bend);
      }
      else if (M.trem) put(b, 1.5, C[0], .5);
      b += d;
    }
    if (Math.abs(b - b0 - M.beats) > 1e-6) throw new Error(`${id}: la battuta ${i + 1} dura ${b - b0} battiti`);
  });
  return { notes: out.sort((a, b) => a.t - b.t), len: M.bars.length * M.beats * q };
}

// ---------- il suono ----------
// le note vere, in fila in un file solo, ognuna nel suo spazio di slot secondi. m: l'altezza misurata (MIDI, con i centesimi)
const NOTE = {
  chitarra: { f: 'note-chitarra', slot: 3, v: 1.9, m: [40.69, 42.62, 44.67, 46.8, 48.57, 50.81, 53.83, 55.78, 57.9, 60.87, 62.92, 64.8, 66.81, 68.82, 70.82, 72.8, 74.82, 76.78, 78.83, 82.89] },
  armonica: { f: 'note-armonica', slot: 4.8, v: .5, m: [60.17, 65.05, 67.16, 68.88, 70.86, 73.96, 76.8, 80.7, 82.87, 85.96] },
};
const FILE = new Map(); // file -> { b: il suono, ko: non si carica }
function carica(A, f) {
  let x = FILE.get(f); if (x) return x;
  x = {}; FILE.set(f, x);
  fetch(`audio/strumenti/${f}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => A.decodeAudioData(b)).then(b => { x.b = b; }).catch(() => { x.ko = true; setTimeout(() => FILE.delete(f), 20000); }); // più tardi si riprova
  return x;
}
export const pronte = (A, ins) => { const x = carica(A, NOTE[ins].f); return !!(x.b || x.ko); };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const kits = new WeakMap(); // per ogni contesto audio: le corde già calcolate, l'onda dell'ancia, il soffio
function kitOf(A) {
  let k = kits.get(A); if (k) return k;
  const amp = [0, 1, .75, .62, .5, .3, .34, .2, .16, .12, .1, .06, .05], nb = A.createBuffer(1, A.sampleRate, A.sampleRate), d = nb.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  k = { str: new Map(), reed: A.createPeriodicWave(new Float32Array(amp.length), new Float32Array(amp)), noise: nb }; kits.set(A, k); return k;
}
// la corda di nylon: un colpo di rumore morbido che gira in una linea di ritardo e si spegne. L'intonazione esatta la dà playbackRate
function string(A, m) {
  const K = kitOf(A).str; if (K.has(m)) return K.get(m);
  const sr = A.sampleRate, f = hz(m), N = Math.max(2, Math.floor(sr / f - .5)), len = Math.floor(sr * (m < 55 ? 3.2 : 2.4)), b = A.createBuffer(1, len, sr), y = b.getChannelData(0);
  const ex = new Float32Array(N); let lp = 0; for (let i = 0; i < N; i++) { lp += .38 * (Math.random() * 2 - 1 - lp); ex[i] = lp; }
  const pk = Math.max(1, Math.floor(N * .22)), mean = ex.reduce((a, v) => a + v, 0) / N; // dove la pizzichi: toglie qualche armonica
  const g = Math.pow(.001, 1 / (f * (m < 55 ? 4.2 : 2.8))); let top = 0;
  for (let i = 0; i < len; i++) { y[i] = i < N ? ex[i] - mean - .8 * (ex[(i - pk + N) % N] - mean) : g * .5 * (y[i - N] + y[i - N - 1 < 0 ? 0 : i - N - 1]); top = Math.max(top, Math.abs(y[i])); }
  const fade = sr * .1 | 0; for (let i = 0; i < len; i++) y[i] *= .9 / (top || 1) * Math.min(1, (len - i) / fade);
  const r = { b, rate: f / (sr / (N + .5)) }; K.set(m, r); return r;
}
// dove finisce lo strumento: la cassa della chitarra, o le mani attorno all'armonica
export function instrument(A, ins, dest) {
  if (FILE.get(NOTE[ins].f)?.b) { const g = A.createGain(); g.gain.value = NOTE[ins].v; g.connect(dest); return g; } // le note vere hanno già la loro cassa
  const g = A.createGain(), eq = (type, f, q, db) => { const x = A.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; if (db) x.gain.value = db; return x; };
  const chain = ins === 'chitarra' ? [eq('peaking', 110, 1.6, 5), eq('peaking', 225, 1.4, 4), eq('lowpass', 4200, .5)] : [eq('highpass', 260, .7), eq('peaking', 1300, 1, 4), eq('lowpass', 3600, .6)];
  chain.reduce((a, x) => (a.connect(x), x), g).connect(dest); g.gain.value = ins === 'chitarra' ? .55 : .2; return g;
}
export function playNote(A, ins, n, t, to) {
  const g = A.createGain(), N = NOTE[ins], B = FILE.get(N.f)?.b;
  if (B) { // la nota vera più vicina, portata all'altezza giusta
    const i = N.m.reduce((a, m, k) => Math.abs(m - n.m) < Math.abs(N.m[a] - n.m) ? k : a, 0), rate = 2 ** ((n.m - N.m[i]) / 12), s = A.createBufferSource(), gui = ins === 'chitarra';
    const d = Math.min((N.slot - .2) / rate, gui ? n.d + .9 : Math.max(.09, n.d * .95)), a = gui ? .002 : Math.min(.03, d * .2), z = gui ? Math.min(.35, d * .5) : Math.min(.07, d * .3);
    s.buffer = B; s.playbackRate.setValueAtTime(rate, t); if (n.bend) { s.playbackRate.setValueAtTime(rate * .925, t); s.playbackRate.setValueAtTime(rate * .925, t + .05); s.playbackRate.exponentialRampToValueAtTime(rate, t + Math.min(.32, d * .5)); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(n.v, t + a); g.gain.setValueAtTime(n.v, t + d - z); g.gain.linearRampToValueAtTime(0, t + d);
    if (!gui && d > .8) { const l = A.createOscillator(), lg = A.createGain(), h = A.createGain(); l.frequency.value = 4.8; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(.18, t + d * .7); l.connect(lg).connect(h.gain); s.connect(h).connect(g); l.start(t); l.stop(t + d); } // la mano che si apre e si chiude
    else s.connect(g);
    g.connect(to); s.start(t, i * N.slot); s.stop(t + d + .01); return;
  }
  if (ins === 'chitarra') {
    const { b, rate } = string(A, n.m), s = A.createBufferSource(), end = t + Math.min(b.duration / rate, n.d + .9);
    s.buffer = b; s.playbackRate.value = rate; g.gain.setValueAtTime(n.v, t); g.gain.setValueAtTime(n.v, Math.max(t, end - .35)); g.gain.linearRampToValueAtTime(0, end);
    s.connect(g).connect(to); s.start(t); s.stop(end + .02); return;
  }
  const K = kitOf(A), f = hz(n.m), d = Math.max(.1, n.d * .93), o = A.createOscillator(); o.setPeriodicWave(K.reed);
  if (n.bend) { o.frequency.setValueAtTime(f * .915, t); o.frequency.setValueAtTime(f * .915, t + .05); o.frequency.exponentialRampToValueAtTime(f, t + Math.min(.32, d * .5)); } else o.frequency.setValueAtTime(f, t);
  const a = Math.min(.045, d * .3); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(n.v, t + a); g.gain.linearRampToValueAtTime(n.v * .8, t + d * .7); g.gain.linearRampToValueAtTime(0, t + d + .04);
  o.connect(g).connect(to); o.start(t); o.stop(t + d + .06);
  if (d > .5) { const l = A.createOscillator(), lg = A.createGain(); l.frequency.value = 5.4; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(n.v * .2, t + d * .6); l.connect(lg).connect(g.gain); l.start(t); l.stop(t + d); } // la mano che si apre e si chiude: si ferma prima della nota
  const s = A.createBufferSource(), bp = A.createBiquadFilter(), bg = A.createGain(); s.buffer = K.noise; bp.type = 'bandpass'; bp.frequency.value = 2200; bp.Q.value = .8; // il soffio
  bg.gain.setValueAtTime(n.v * .22, t); bg.gain.exponentialRampToValueAtTime(n.v * .03, t + Math.min(.15, d)); bg.gain.linearRampToValueAtTime(0, t + d);
  s.connect(bp).connect(bg).connect(to); s.start(t, Math.random() * .3); s.loop = true; s.stop(t + d + .02);
}
// chi suona: una lista di brani, uno dopo l'altro. pump() va chiamato spesso: mette in coda solo le note del prossimo mezzo secondo.
// Le registrazioni partono intere, appena sono caricate
export function player(A, dest, ins, list) {
  const out = A.createGain(); out.connect(dest);
  let i = 0, S = null, k = 0, t0 = A.currentTime + .25, to = null, src = null, fine = false; pronte(A, ins);
  const pronto = () => { // il brano da suonare, quando il suo file è arrivato. null: non ancora
    const f = MELODIES[list[i % list.length]].rec, x = f && carica(A, f);
    if (x?.b) return { b: x.b, len: x.b.duration };
    if (x && !x.ko || !pronte(A, ins)) return null;
    return score(f ? { chitarra: 'neve', armonica: 'vento' }[ins] : list[i % list.length]); // senza la registrazione, una melodia scritta
  };
  return {
    get mel() { return list[i % list.length]; },
    pump() {
      const now = A.currentTime; if (fine) return;
      if (S && now + .5 >= t0 + S.len) { t0 = Math.max(now, t0 + S.len + .9); S = null; i++; }
      if (!S) {
        if (!(S = pronto())) return; k = 0; t0 = Math.max(t0, now + .1);
        if (S.b) { src = A.createBufferSource(); src.buffer = S.b; src.connect(out); src.start(t0); const qui = MELODIES[list[i % list.length]].rec; for (const [f, x] of FILE) if (x.b && f !== qui && !f.startsWith('note-')) FILE.delete(f); } // in memoria resta una registrazione sola
        else to = instrument(A, ins, out);
      }
      if (now + 12 > t0 + S.len) { const f = MELODIES[list[(i + 1) % list.length]].rec; if (f) carica(A, f); } // il prossimo si prepara prima
      if (S.b) return;
      if (S.notes[k] && t0 + S.notes[k].t < now - .3) t0 = now + .1 - S.notes[k].t; // la scheda era in pausa: riprende da dove era
      for (; k < S.notes.length && t0 + S.notes[k].t <= now + .5; k++) { const n = S.notes[k]; playNote(A, ins, { ...n, v: n.v * (.9 + Math.random() * .2) }, Math.max(now, t0 + n.t + Math.random() * .008), to); }
    },
    stop(sec = .4) { fine = true; const g = out.gain, now = A.currentTime; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0, now + sec); setTimeout(() => { try { src?.stop(); } catch {} out.disconnect(); }, sec * 1000 + 800); },
  };
}
