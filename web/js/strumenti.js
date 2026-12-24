// Chitarra classica e armonica a bocca: melodie originali, scritte per il gioco, e suono sintetizzato (Web Audio), senza file audio.
// La chitarra è una corda pizzicata simulata (Karplus-Strong) dentro una cassa; l'armonica sono ance ricche di armoniche,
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
// lev: il livello di Musica che serve (senza: la sai da subito). bars: battute «accordo|note», note = altezza:durata in battiti, - pausa, + insieme, ~ nota piegata
export const MELODIES = {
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

  vento: { ins: 'armonica', n: 'Vento dell\'Adda', bpm: 88, beats: 3, d: 'Un\'aria di fiume, lenta e larga. Sembra vecchia di cent\'anni.', bars: [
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
  // brani western, originali anche questi: si imparano salendo di livello in Musica
  polvere: { ins: 'chitarra', n: 'Polvere sulla provinciale', lev: 1, bpm: 112, beats: 4, pat: 'galoppo', d: 'Western. Un cavallo al trotto sotto le corde, e la strada dritta fino all\'orizzonte.', bars: [
    'Em|B4:1.5 E5:.5 G5:2', 'D|F#5:1.5 E5:.5 D5:2', 'C|E5:1 G5:1 E5:1 C5:1', 'B7|B4:3 -:1', 'Em|E5:1.5 F#5:.5 G5:1 B5:1', 'D|A5:2 F#5:1 D5:1', 'Am|C5:1 E5:1 A5:1 G5:1', 'B7|F#5:4',
    'G|G5:1.5 A5:.5 B5:2', 'D|A5:1 F#5:1 D5:2', 'Am|E5:1.5 D5:.5 C5:1 A4:1', 'Em|B4:3 E5:1', 'C|G5:1 E5:1 C5:1 E5:1', 'B7|D#5:1 F#5:1 B5:2', 'Em|G5:1 F#5:.5 D#5:.5 E5:2', 'Em|E5:4'] },
  ombre: { ins: 'chitarra', n: 'Due ombre a mezzogiorno', lev: 2, bpm: 76, beats: 4, pat: 'duello', d: 'Western. Un duello lento: due uomini fermi, una piazza vuota, nessuno che respira.', bars: [
    'Dm|A4:3 D5:1', 'Dm|F5:2 E5:1 D5:1', 'Gm|D5:3 A#4:1', 'A|C#5:4', 'Dm|D5:1 E5:1 F5:2', 'Bb|F5:2 D5:1 F5:1', 'Gm|G5:3 F5:1', 'A|E5:4',
    'F|A5:3 F5:1', 'C|G5:2 E5:1 C5:1', 'Bb|D5:1.5 F5:.5 A#5:2', 'A|A5:3 G5:1', 'Dm|F5:1.5 E5:.5 D5:2', 'Gm|A#4:1 D5:1 G5:1 F5:1', 'A|E5:2 C#5:2', 'Dm|D5:4'] },
  diligenza: { ins: 'chitarra', n: 'La diligenza non si ferma', lev: 3, bpm: 138, beats: 4, pat: 'galoppo', d: 'Western. Al galoppo, con le dita che corrono: guai a perdere le redini.', bars: [
    'Am|A4:.5 C5:.5 E5:1 E5:.5 D5:.5 C5:1', 'G|B4:.5 D5:.5 G5:1 D5:2', 'F|A4:.5 C5:.5 F5:1 F5:.5 E5:.5 D5:1', 'E|E5:3 B4:1',
    'Am|E5:.5 E5:.25 E5:.25 A5:1 G5:.5 F5:.5 E5:1', 'G|D5:.5 D5:.25 D5:.25 G5:1 F5:.5 E5:.5 D5:1', 'F|C5:.5 C5:.25 C5:.25 F5:1 E5:.5 D5:.5 C5:1', 'E|B4:1 D5:1 G#4:2',
    'C|G5:1.5 E5:.5 C5:1 G5:1', 'G|D5:1.5 B4:.5 G4:1 D5:1', 'Dm|F5:1 A5:1 F5:1 D5:1', 'Am|E5:3 C5:1',
    'F|A5:.5 G5:.5 F5:.5 E5:.5 F5:1 C5:1', 'E|E5:.5 F5:.5 E5:.5 D5:.5 B4:1 G#4:1', 'Am|A4:.5 B4:.5 C5:.5 E5:.5 A5:2', 'Am|A4:4'] },
  sole: { ins: 'chitarra', n: 'L\'ultimo sole', lev: 4, bpm: 72, beats: 3, trem: true, d: 'Western. Tutta in tremolo, larga come una pianura: qualcuno se ne va a cavallo e non si volta.', bars: [
    'Am|A4:1 E5:2', 'F|C5:1 F5:1 A5:1', 'C|G5:2 E5:1', 'G|D5:3', 'Am|E5:1 C5:1 A5:1', 'F|A5:2 G5:1', 'Dm|F5:1 E5:1 D5:1', 'E|E5:3',
    'F|A5:2 C6:1', 'G|B5:2 G5:1', 'C|G5:1 E5:1 C6:1', 'Am|A5:3', 'Dm|F5:1 A5:1 D6:1', 'E|B5:2 G#5:1', 'Am|C6:1 B5:1 E5:1', 'A|A5:3'] },
  forestiero: { ins: 'armonica', n: 'Il forestiero', lev: 1, bpm: 66, beats: 4, d: 'Western. Note lunghe e piegate: uno arriva da lontano e nessuno gli chiede il nome.', bars: [
    'E5~:3 C5:1', 'D5:1 C5:.5 B4:.5 A4:2', 'A4:1 C5:1 G5~:2', 'E5:4', 'F5~:2 E5:.5 D5:.5 C5:1', 'D5:1 F5:1 A5~:2',
    'G5:1 E5:.5 D5:.5 B4:2', 'A4:3 -:1', 'A5~:3 G5:1', 'E5:1.5 D5:.5 C5:2', 'D5~:1 F5:1 E5:1 B4:1', 'A4+E5:4'] },
  ovest: { ins: 'armonica', n: 'Al trotto verso ovest', lev: 2, bpm: 120, beats: 4, d: 'Western. Gli zoccoli li fai con il fiato, e fra uno e l\'altro canti.', bars: [
    '&& &&', 'B4:1 E5:1 G5~:2', 'F#5:.5 E5:.5 D5:1 &&', 'A4:1 D5:1 F#5~:2', 'E5:1 B4:1 &&', 'G5:1 A5:1 B5~:2', 'A5:.5 G5:.5 F#5:1 &&', 'E5:1 G5:.5 F#5:.5 D5:1 B4:1',
    'E5:2 &&', 'D5:1.5 E5:.5 G5:2', 'C5:1.5 D5:.5 E5:1 G5:1', 'B4:1 D5:1 F#5~:2', 'E5:1 D5:.5 B4:.5 &&', 'G4:1 A4:1 B4:1 D5:1', 'E4+B4:1 D4+A4:1 E4+B4:2', 'E4+G4+B4:4'] },
  passi: { ins: 'armonica', n: 'Tre passi nella polvere', lev: 3, bpm: 58, beats: 4, d: 'Western. La resa dei conti: contano più i silenzi delle note.', bars: [
    'D5~:2 -:2', 'D5:.5 F5:.5 A5~:2 -:1', 'G5:1 F5:.5 E5:.5 C#5+E5:2', 'D5+F5:3 -:1', 'A#4~:1 D5:1 G5~:2', 'F5:1 E5:1 C5+F5:2',
    'E5:1 G5:1 A#5~:2', 'A5:3 -:1', 'D5:.5 F5:.5 A5:1 C6~:2', 'A#5:1 A5:.5 G5:.5 D5+F5:2', 'E5~:1 G5:1 C#5+E5:2', 'A4+D5:4'] },
  titoli: { ins: 'armonica', n: 'Titoli di coda', lev: 4, bpm: 72, beats: 4, d: 'Western. Il gran finale a due voci: lo schermo si allarga, la musica sale, si accendono le luci.', bars: [
    'D5:1 G5:1 B5~:2', 'A5:1.5 G5:.5 D5+F#5:2', 'E5+G5:1.5 D5:.5 C5+E5:2', 'D5+F#5:3 D5:1', 'B4+G5:1 D5+A5:1 G5+B5:2', 'G5+C6:1.5 B5:.5 E5+A5:2',
    'G5:1 E5:1 C5+A5:1 D5+F#5:1', 'B4+G5:3 -:1', 'E5+B5~:2 D5+A5:1 B4+G5:1', 'C5+E5:1 E5+G5:1 G5+C6:2', 'G5+B5:1 D5+G5:1 D5+F#5:2', 'B4+D5+G5:4'] },
};
const CHUG = 'D4+G4:.5 D4+G4:.25 B3+D4:.25 D4+G4:.5 D4+G4:.25 B3+D4:.25'; // il treno: due battiti di accordi soffiati
const TROT = 'E4+B4:.5 E4+B4:.25 E4+B4:.25 E4+G4:.5 E4+G4:.25 E4+G4:.25'; // gli zoccoli: lungo, corto corto
export const melodiesOf = ins => Object.entries(MELODIES).filter(([, m]) => m.ins === ins).map(([id, m]) => ({ id, ...m }));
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
  const g = A.createGain(), eq = (type, f, q, db) => { const x = A.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; if (db) x.gain.value = db; return x; };
  const chain = ins === 'chitarra' ? [eq('peaking', 110, 1.6, 5), eq('peaking', 225, 1.4, 4), eq('lowpass', 4200, .5)] : [eq('highpass', 260, .7), eq('peaking', 1300, 1, 4), eq('lowpass', 3600, .6)];
  chain.reduce((a, x) => (a.connect(x), x), g).connect(dest); g.gain.value = ins === 'chitarra' ? .55 : .2; return g;
}
export function playNote(A, ins, n, t, to) {
  const g = A.createGain();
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
// chi suona: una lista di melodie, una dopo l'altra. pump() va chiamato spesso: mette in coda solo le note del prossimo mezzo secondo
export function player(A, dest, ins, list) {
  const to = instrument(A, ins, dest); let i = 0, S = score(list[0]), k = 0, t0 = A.currentTime + .25;
  return {
    get mel() { return list[i % list.length]; },
    pump() {
      const now = A.currentTime;
      if (S.notes[k] && t0 + S.notes[k].t < now - .3) t0 = now + .1 - S.notes[k].t; // la scheda era in pausa: riprende da dove era
      for (;;) {
        if (k >= S.notes.length) { if (now + .5 < t0 + S.len) return; t0 = Math.max(now, t0 + S.len + .9); S = score(list[++i % list.length]); k = 0; }
        const n = S.notes[k]; if (t0 + n.t > now + .5) return;
        playNote(A, ins, { ...n, v: n.v * (.9 + Math.random() * .2) }, Math.max(now, t0 + n.t + Math.random() * .008), to); k++;
      }
    },
    stop(sec = .4) { const g = to.gain, now = A.currentTime; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0, now + sec); setTimeout(() => to.disconnect(), sec * 1000 + 800); },
  };
}
