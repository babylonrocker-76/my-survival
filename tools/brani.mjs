// Incide i brani originali delle cassette (web/audio/nastri/*.mp3): node tools/brani.mjs [brano ...]
// Serve Playwright con Chromium (il suono lo calcola Web Audio) e ffmpeg. Il gioco usa solo gli mp3 già pronti.
import { midi } from '../web/js/strumenti.js';

// giro: accordi, uno per battuta. parti: [quante battute, che cosa suona, melodia]. Le melodie sono note:durata in battiti, | fra le battute
const M = {
  lungo_s: '-:1 A4:.5 D5:.5 F5:1 E5:1|D5:2 A4:1 -:1|D5:1 A#4:1 F4:1 A#4:1|C5:1.5 D5:.5 E5:2|-:1 A4:.5 D5:.5 F5:1 G5:1|A5:2 F5:1 D5:1|D5:1 F5:1 A#5:1 A5:1|G5:3 E5:1',
  lungo_r: 'F5:1.5 D5:.5 F5:1 G5:1|E5:1.5 C5:.5 E5:1 G5:1|A5:1.5 G5:.5 E5:1 C5:1|D5:3 A4:1|F5:1.5 D5:.5 F5:1 A#5:1|G5:1 E5:1 G5:1 C6:1|A5:2 E5:1 G5:1|F5:1 E5:1 D5:2',
  cab_s: 'E5:1.5 D5:.5 C5:1 G4:1|B4:2 D5:1 B4:1|A4:1.5 C5:.5 E5:1 D5:1|C5:3 A4:1|E5:1.5 D5:.5 C5:1 G5:1|D5:2 G5:1 F5:1|E5:1 C5:1 A4:1 C5:1|A4:2 G4:2',
  cab_r: 'A5:1.5 G5:.5 F5:1 C5:1|B4:1 D5:1 G5:2|G5:1.5 E5:.5 B4:1 E5:1|C5:3 E5:1|A5:1.5 G5:.5 F5:1 A5:1|G5:1 D5:1 B4:1 G5:1|E5:1 D5:.5 E5:.5 C5:2|C5:4',
  turno_s: 'B4:1 B4:.5 C#5:.5 D5:1 B4:1|A4:3 F#4:1|G4:1 B4:.5 A4:.5 G4:1 D4:1|A4:2 C#5:2|B4:1 B4:.5 C#5:.5 D5:1 F#5:1|E5:1 D5:1 A4:2|G4:1 A4:1 B4:1 D5:1|C#5:2 A4:2',
  turno_r: 'D5:.5 D5:.5 D5:1 B4:1 G4:1|D5:.5 D5:.5 F#5:1 A5:2|C#5:.5 C#5:.5 E5:1 C#5:1 A4:1|B4:3 F#5:1|G5:1 F#5:1 D5:2|F#5:1 E5:1 D5:1 A4:1|E5:1.5 C#5:.5 A4:1 C#5:1|B4:4',
  latta_s: 'E5:1.5 E5:.5 D5:.5 B4:1.5|C5:1 B4:.5 C5:.5 E5:2|D5:1.5 D5:.5 B4:1 G4:1|A4:2 F#4:2|E5:1.5 E5:.5 G5:1 E5:1|C5:1 E5:1 G5:2|G5:1 D5:1 B4:1 D5:1|F#5:2 A5:2',
  latta_r: 'E5:.5 G5:.5 G5:1 C6:2|B5:.5 A5:.5 F#5:1 D5:2|D5:.5 G5:.5 B5:1 A5:1 G5:1|E5:2 G5:1 B5:1|C6:1 B5:.5 G5:.5 E5:2|A5:1 F#5:1 D5:1 F#5:1|G5:4|-:1 B4:1 D5:1 E5:1',
  tang: 'A5:.75 A5:.75 E5:.5 A5:.75 B5:.75 C6:.5|A5:.75 A5:.75 F5:.5 C5:.75 F5:.75 A5:.5|G5:.75 G5:.75 E5:.5 C5:.75 E5:.75 G5:.5|B5:.75 B5:.75 G5:.5 D5:.75 G5:.75 B5:.5',
  tang_v: 'E5:1 C5:.5 D5:.5 E5:1 A4:1|C5:1 A4:.5 C5:.5 F5:2|E5:1 G5:.5 E5:.5 C5:1 E5:1|D5:3 -:1|E5:1 C5:.5 D5:.5 E5:1 A5:1|F5:1 E5:.5 F5:.5 A5:2|G5:1 E5:1 C5:1 E5:1|D5:1 B4:1 G4:2',
  ore: '-:1.5 G5:.5 D#5:1 C5:1|-:1.5 D#5:.5 C5:.5 G#4:1.5|-:1.5 F5:.5 G#5:1 F5:1|D5:1 F5:1 G5:2|-:1.5 G5:.5 A#5:1 G5:1|C6:1 G#5:1 D#5:2|F5:.5 G5:.5 G#5:1 C6:2|B5:2 G5:2',
  moto_s: 'E4:1 G4:1 B4:1 A4:.5 G4:.5|G4:2 E4:1 G4:1|A4:1.5 G4:.5 F#4:1 D4:1|E4:2 A4:2|E4:1 G4:1 B4:1 D5:1|B4:1.5 G4:.5 E4:1 G4:1|F#4:1 A4:1 D5:1 A4:1|C#5:2 A4:2',
  moto_r: 'B4:1 E5:1 D5:.5 B4:1.5|C5:1.5 B4:.5 G4:2|D5:1 B4:1 D5:1 G5:1|F#5:1.5 E5:.5 D5:2|E5:1 E5:.5 D5:.5 B4:2|G5:1.5 E5:.5 C5:2|D5:1 G4:1 B4:1 D5:1|A4:1 D5:1 F#5:2',
  cem: '-:2 C5:.5 D5:.5 D#5:1|D5:1.5 C5:.5 A#4:1 G4:1|-:1 G#4:.5 C5:.5 D#5:2|D5:3 B4:1|-:2 G5:1 D#5:1|F5:1.5 D#5:.5 D5:1 A#4:1|C5:2 G#4:1 D#5:1|D5:1 B4:1 G4:2',
  ghisa_s: '-:1 E5:.5 G5:.5 B5:1 A5:.5 G5:.5|E5:3 D5:1|C5:.5 D5:.5 E5:1 A5:1 G5:1|E5:1.5 D5:.5 B4:2|-:1 B5:.5 A5:.5 G5:1 E5:1|G5:1 E5:1 B4:2|A4:1 C5:1 E5:1.5 G5:.5|B5:3 -:1',
  ghisa_r: 'G5:1.5 E5:.5 C5:1 E5:1|F#5:1.5 D5:.5 A5:2|G5:.5 A5:.5 B5:1 G5:1 E5:1|B4:3 D5:1|E5:1 G5:1 C6:1 B5:1|A5:1.5 F#5:.5 D5:2|E5:.5 G5:.5 B5:1 E6:2|D6:.5 B5:.5 G5:1 E5:2',
  file_s: 'C#5:1 E5:2 C#5:1|D5:1.5 B4:.5 G4:2|F#4:1 A4:1 D5:1 E5:1|C#5:3 E5:1|A5:1.5 E5:.5 C#5:1 E5:1|G5:2 D5:1 B4:1|A4:1 D5:1 F#5:1.5 E5:.5|E5:4',
  file_r: 'F#5:1 F#5:.5 G5:.5 A5:1 F#5:1|E5:3 C#5:1|B4:1 E5:1 G#5:1 B5:1|A5:2 F#5:2|G5:1.5 G5:.5 B5:1 G5:1|A5:2 F#5:1 D5:1|E5:1 G#5:1 B5:2|B5:1 G#5:1 E5:2',
  valico_s: 'A5:.5 G5:.5 E5:1 C5:1 E5:1|F5:1.5 E5:.5 C5:2|D5:.5 E5:.5 G5:1 B5:1 G5:1|A5:3 -:1|C6:.5 B5:.5 A5:1 E5:1 A5:1|A5:1 F5:1 C5:1 F5:1|G5:.5 A5:.5 B5:1 D6:1 B5:1|C6:1 A5:1 E5:2',
  valico_r: 'A5:1.5 G5:.5 F5:1 C5:1|B5:1.5 A5:.5 G5:1 D5:1|E5:1 G5:1 C6:2|C6:1 B5:.5 A5:.5 E5:2|F5:1 A5:1 D6:1 A5:1|C6:1.5 A5:.5 F5:2|G#5:1 B5:1 E6:1 B5:1|G#5:2 E5:2',
  grill_s: 'D5:1 B4:.5 D5:.5 G5:1 D5:1|E5:1.5 D5:.5 C5:1 G4:1|B4:1 D5:1 G5:1 B5:1|A5:2 F#5:1 D5:1|G5:1 G5:.5 F5:.5 D5:1 B4:1|C5:1 E5:1 G5:2|D5:1 B4:1 G4:1 B4:1|A4:1 D5:1 F#5:2',
  grill_r: 'E5:.5 E5:.5 G5:1 C6:1 G5:1|B5:1.5 A5:.5 G5:2|F#5:.5 F#5:.5 A5:1 D6:1 A5:1|B5:3 D5:1|E5:1 G5:1 C6:1 E6:1|D6:1.5 B5:.5 G5:2|A5:1 F#5:1 D5:1 F#5:1|A5:4',
};
// riff: come le melodie, ma in semitoni sopra la fondamentale dell'accordo; lo suonano insieme chitarra, basso e, se c'è, l'organo
export const BRANI = {
  lungolago: { bpm: 120, giri: { s: 'Dm Dm A# C', r: 'A# C Am Dm' }, kit: 'elettronica', parti: [
    [4, 's', 'cassa basso8'], [4, 's', 'disco basso8 arp'], [8, 's', 'disco basso8 arp pad lead', 'lungo_s'], [8, 'r', 'disco basso8 arp pad brass lead', 'lungo_r'],
    [4, 's', 'cassa arp pad'], [8, 'r', 'disco basso8 arp pad brass lead', 'lungo_r'], [4, 's', 'disco basso8 arp']] },
  cabina: { bpm: 88, giri: { s: 'C G Am F', r: 'F G Em Am F G C C' }, kit: 'gated', parti: [
    [2, 's', 'pad epiano'], [8, 's', 'ballata pad epiano bassol campane', 'cab_s'], [8, 'r', 'ballata pad epiano bassol arp lead', 'cab_r'], [8, 'r', 'ballata pad epiano bassol arp brass lead', 'cab_r'], [2, 's', 'pad epiano']] },
  turno: { bpm: 152, giri: { s: 'Bm D G A', r: 'G D A Bm' }, kit: 'secca', parti: [
    [4, 's', 'wave bassop'], [8, 's', 'wave bassop chitarra'], [8, 's', 'wave bassop chitarra lead', 'turno_s'], [8, 'r', 'wave bassop chitarra pad lead', 'turno_r'],
    [8, 's', 'wave bassop chitarra lead', 'turno_s'], [16, 'r', 'wave bassop chitarra pad lead', 'turno_r'], [4, 's', 'wave bassop']] },
  latta: { bpm: 124, giri: { s: 'Em C G D', r: 'C D G Em C D G G' }, kit: 'gated', parti: [
    [4, 's', 'rock distorta'], [8, 's', 'rock bassop palm brass solo', 'latta_s'], [8, 'r', 'rock bassop distorta pad solo', 'latta_r'], [4, 's', 'rock bassop palm'],
    [8, 's', 'rock bassop palm brass solo', 'latta_s'], [8, 'r', 'rock bassop distorta pad solo', 'latta_r'], [4, 's', 'rock bassop distorta']] },
  tangenziale: { bpm: 138, giri: { s: 'Am F C G', r: 'Am F C G' }, kit: 'dance', parti: [
    [4, 's', 'cassa'], [4, 's', 'cassa levare arp'], [8, 'r', 'dance levare super', 'tang'], [8, 's', 'dance levare pad organo', 'tang_v'],
    [4, 's', 'pad super', 'tang'], [16, 'r', 'dance levare pad arp super', 'tang'], [4, 's', 'cassa levare']] },
  ore: { bpm: 122, giri: { s: 'Cm G# Fm G', r: 'Cm G# Fm G' }, kit: 'dance', parti: [
    [4, 's', 'house'], [4, 's', 'house bassoh'], [8, 's', 'house bassoh piano'], [8, 'r', 'house bassoh piano pad organo', 'ore'], [4, 's', 'piano pad'], [8, 'r', 'house bassoh piano pad organo', 'ore'], [4, 's', 'house bassoh']] },
  motorino: { bpm: 116, giri: { s: 'Em G D A', r: 'Em C G D' }, kit: 'secca', parti: [
    [2, 's', 'pulita'], [8, 's', 'garage bassol pulita solo', 'moto_s'], [8, 'r', 'garagef bassop distorta solo', 'moto_r'], [4, 's', 'garage bassol pulita'],
    [8, 's', 'garage bassol pulita solo', 'moto_s'], [8, 'r', 'garagef bassop distorta solo', 'moto_r'], [2, 's', 'pulita']] },
  cemento: { bpm: 82, giri: { s: 'Cm Gm G# G', r: 'Cm Gm G# G' }, kit: 'secca', parti: [
    [2, 's', 'vinile epiano'], [2, 's', 'vinile trip epiano bassol'], [8, 's', 'vinile trip epiano bassol campane', 'cem'], [4, 's', 'vinile trip pad bassol'], [8, 's', 'vinile trip epiano pad bassol organo', 'cem'], [2, 's', 'vinile epiano']] },
  // rock anni 70: riff all'unisono, organo distorto, batteria che non sta mai ferma
  ghisa: { bpm: 126, giri: { s: 'Em Em Am Em', r: 'C D Em Em' }, kit: 'secca', riff: '0:1 0:.5 10:.5 12:1 7:.5 5:.5|0:1 0:.5 3:.5 5:.5 3:.5 0:1', parti: [
    [4, 's', 'riff'], [4, 's', 'hard riff riffo'], [8, 's', 'hard riff leslie', 'ghisa_s'], [8, 'r', 'furia bassf potenza hammond solo', 'ghisa_r'], [4, 's', 'hard riff riffo'],
    [8, 's', 'hard riff solo', 'ghisa_s'], [8, 'r', 'furia bassf potenza hammond leslie', 'ghisa_r'], [4, 's', 'hard riff riffo'], [2, 'r', 'potenza hammond']] },
  file: { bpm: 132, giri: { s: 'A G D A', r: 'D A E F#m G D E E' }, kit: 'secca', parti: [
    [4, 's', 'arp'], [4, 's', 'arp potenza'], [8, 's', 'furia arp bassf potenza solo', 'file_s'], [8, 'r', 'hard bassf potenza hammond solo', 'file_r'], [4, 's', 'arp pad'],
    [8, 's', 'furia arp bassf potenza leslie', 'file_s'], [8, 'r', 'furia bassf potenza hammond solo', 'file_r'], [4, 's', 'furia arp bassf potenza']] },
  // hard rock anni 80: chitarra al galoppo, rullante da palazzetto
  valico: { bpm: 144, giri: { s: 'Am F G Am', r: 'F G C Am Dm F E E' }, kit: 'gated', parti: [
    [4, 's', 'galoppo'], [4, 's', 'hard galoppo bassop'], [8, 's', 'hard galoppo bassop solo', 'valico_s'], [8, 'r', 'hard bassop potenza pad solo', 'valico_r'], [4, 's', 'hard galoppo bassop'],
    [8, 's', 'hard galoppo bassop pad lead', 'valico_s'], [8, 'r', 'furia bassop potenza pad solo', 'valico_r'], [4, 's', 'hard galoppo bassop']] },
  grill: { bpm: 118, giri: { s: 'G C G D', r: 'C G D G C G D D' }, kit: 'gated', parti: [
    [4, 's', 'boogie'], [4, 's', 'rock boogie bassop'], [8, 's', 'rock boogie bassop solo', 'grill_s'], [8, 'r', 'hard bassop potenza hammond solo', 'grill_r'],
    [8, 's', 'rock boogie bassop leslie', 'grill_s'], [8, 'r', 'hard bassop potenza hammond solo', 'grill_r'], [4, 's', 'rock boogie bassop']] },
};
// batteria: sedicesimi. k cassa, s rullante, c battimani, h charleston, o charleston aperto, m tom. Maiuscolo: più forte
const BATT = {
  cassa: { k: 'K...K...K...K...', o: '..h...h...h...h.' }, disco: { k: 'K...K...K...K...', c: '....C.......C...', h: 'h.h.h.h.h.h.h.h.', o: '..O...O...O...O.' },
  ballata: { k: 'K.....k.K.......', s: '....S.......S...', h: 'h.h.h.h.h.h.h.h.' }, wave: { k: 'K.....k.K.......', s: '....S.......S..s', h: 'H.h.H.h.H.h.H.h.' },
  rock: { k: 'K.....k.K.k.....', s: '....S.......S...', h: 'H.h.H.h.H.h.H.h.' }, dance: { k: 'K...K...K...K...', c: '....C.......C...', o: '..O...O...O...O.', h: 'hhhhhhhhhhhhhhhh' },
  house: { k: 'K...K...K...K...', c: '....C.......C...', o: '..O...O...O...O.', h: 'h..hh..hh..hh.hh', s: '.......s.......s' },
  garage: { k: 'K.....k...k.....', s: '....S.......S...', h: 'H.h.H.h.H.h.H.h.' }, garagef: { k: 'K..k..k.K.k...k.', s: '....S.......S..s', o: 'O...O...O...O...' },
  trip: { k: 'K.k.......k..k..', s: '....S..s.s..S...', h: 'h.hhh.h.h.hhh.h.' },
  hard: { k: 'K..k....K.k.....', s: '....S..s....S...', h: 'H.h.H.h.H.h.H.h.' }, furia: { k: 'K..k..k.K.k..k..', s: '....S..s.s..S..s', o: 'O...O...O...O...', m: '..............mm' },
};
const HIT = { k: ['kick', .72], s: ['snare', .8], c: ['clap', .6], h: ['hat', .22], o: ['open', .26], m: ['tom', .6] };
const giro = c => { const m = /^([A-G]#?)(m?)$/.exec(c), r = midi(m[1] + '3'); return { r, n: [r, r + (m[2] ? 3 : 4), r + 7] }; };
const inOtt = (m, lo) => { while (m < lo) m += 12; while (m >= lo + 12) m -= 12; return m; };
// le voci: o = [onda, ottava o semitoni, stonatura in centesimi, forza], f = filtro [da, a, in quanti secondi], a attacco, r rilascio, dec = si spegne da sé
const VOCI = {
  basso8: { o: [['sawtooth', 0, 0, 1], ['square', -12, 0, .5]], f: [1400, 300, .12], a: .004, r: .05, dec: .25, v: .34 },
  levare: { o: [['sawtooth', 0, 0, 1], ['square', 0, 8, .6]], f: [1800, 350, .14], a: .003, r: .05, dec: .3, v: .29 },
  bassol: { o: [['triangle', 0, 0, 1], ['sine', 0, 0, .6]], f: [900, 400, .3], a: .01, r: .08, dec: 1.6, v: .28 },
  bassop: { o: [['sawtooth', 0, 0, .8], ['triangle', 0, 0, .7]], f: [1700, 600, .15], a: .003, r: .05, dec: .5, v: .29 },
  bassoh: { o: [['sine', 0, 0, 1], ['sine', 12, 0, .6], ['square', 0, 0, .12]], f: [1200, 700, .1], a: .004, r: .05, dec: .5, v: .31 },
  arp: { o: [['square', 0, 0, .7], ['sawtooth', 0, 9, .5]], f: [3200, 900, .12], a: .003, r: .06, dec: .18, v: .17, eco: .35, rev: .15 },
  pad: { o: [['sawtooth', 0, -9, .5], ['sawtooth', 0, 9, .5]], f: [700, 1500, 1.4], a: .25, r: .5, v: .12, rev: .4 },
  brass: { o: [['sawtooth', 0, -6, .7], ['sawtooth', 0, 7, .7], ['square', 0, 0, .3]], f: [2600, 1100, .3], a: .02, r: .12, dec: .5, v: .12, rev: .25 },
  lead: { o: [['sawtooth', 0, -5, .7], ['square', 0, 6, .5]], f: [3000, 2200, .3], a: .015, r: .1, v: .24, vib: 1, eco: .3, rev: .2 },
  super: { o: [['sawtooth', 0, -14, .5], ['sawtooth', 0, 0, .6], ['sawtooth', 0, 13, .5], ['sawtooth', -12, 4, .4]], f: [5200, 3200, .2], a: .004, r: .1, v: .22, eco: .25, rev: .2 },
  organo: { o: [['sine', 0, 0, 1], ['sine', 12, 0, .5], ['sine', 19, 0, .3], ['triangle', 0, 5, .3]], f: [4000, 3000, .1], a: .01, r: .08, v: .17, vib: .5, rev: .3, eco: .2 },
  epiano: { o: [['sine', 0, 0, 1], ['sine', 24, 3, .18], ['triangle', 0, -4, .3]], f: [2600, 1000, .5], a: .004, r: .3, dec: 1.3, v: .18, rev: .3 },
  campane: { o: [['sine', 0, 0, 1], ['sine', 19, 0, .25], ['sine', 36, 2, .1]], f: [6000, 3000, .5], a: .003, r: .4, dec: 1.2, v: .31, rev: .4, eco: .3 },
  piano: { o: [['triangle', 0, 0, 1], ['sawtooth', 0, 4, .35], ['square', 12, -3, .12]], f: [4200, 1000, .3], a: .003, r: .1, dec: .55, v: .20, rev: .15 },
  pulita: { o: [['triangle', 0, -7, .8], ['sawtooth', 0, 7, .35]], f: [3400, 900, .3], a: .003, r: .15, dec: .8, v: .21, eco: .2, rev: .3 },
  chitarra: { o: [['sawtooth', 0, -8, .5], ['square', 0, 8, .3]], f: [3800, 1300, .15], a: .003, r: .08, dec: .35, v: .24, eco: .3, rev: .3 },
  distorta: { o: [['sawtooth', 0, -6, .7], ['sawtooth', 0, 6, .7]], f: [2600, 2200, .4], a: .005, r: .07, v: .3, bus: 'dist' },
  palm: { o: [['sawtooth', 0, -4, .7], ['square', 0, 4, .4]], f: [900, 350, .1], a: .003, r: .04, dec: .14, v: .34, bus: 'dist' },
  solo: { o: [['sawtooth', 0, 0, .8], ['square', 0, 5, .3]], f: [3000, 2600, .3], a: .012, r: .1, v: .30, vib: 1.2, bus: 'solo' },
  // l'organo a ruote foniche spinto nell'amplificatore: accordi e assolo
  hammond: { o: [['sine', -12, 0, .7], ['sine', 0, 0, 1], ['sine', 7, 0, .5], ['sine', 12, 0, .5], ['sine', 24, 0, .2]], f: [4200, 3600, .1], a: .006, r: .05, v: .16, vib: .9, bus: 'org' },
  leslie: { o: [['sine', -12, 0, .6], ['sine', 0, 0, 1], ['sine', 7, 0, .45], ['sine', 12, 0, .5], ['sine', 24, 0, .3]], f: [5200, 4200, .1], a: .005, r: .06, v: .3, vib: 1.4, bus: 'orgs' },
};
// il brano come elenco di eventi: { t, b: colpo di batteria, v } oppure { t, w: voce, m, d, v }; t e d in secondi
export function partitura(id) {
  const B = BRANI[id], q = 60 / B.bpm, ev = [], nota = (w, b, m, d, v = 1) => ev.push({ t: b * q, w, m, d: d * q, v });
  let b0 = 0;
  B.parti.forEach(([n, g, strati, mel], pi) => {
    const G = B.giri[g].split(' '), L = strati.split(' '), mb = mel && M[mel].split('|');
    for (let i = 0; i < n; i++, b0 += 4) {
      const A = giro(G[i % G.length]), lo = inOtt(A.r, 33), ch = A.n.map(m => inOtt(m, 57)), ultima = i === n - 1 && pi < B.parti.length - 1;
      for (const s of L) {
        if (BATT[s]) {
          for (const [h, pat] of Object.entries(BATT[s])) [...pat].forEach((c, j) => { if (c !== '.' && !(ultima && n > 2 && j >= 12 && h !== 'k')) ev.push({ t: (b0 + j / 4) * q, b: HIT[h][0], v: HIT[h][1] * (c === c.toUpperCase() ? 1 : .55) }); });
          if (ultima && n > 2) for (let j = 12; j < 16; j++) ev.push({ t: (b0 + j / 4) * q, b: B.kit === 'dance' ? 'clap' : 'snare', v: .35 + (j - 12) * .13 }); // la rullata prima di cambiare parte
          if (i === 0 && n >= 8) ev.push({ t: b0 * q, b: 'crash', v: .35 });
        } else if (s === 'basso8') for (let j = 0; j < 8; j++) nota(s, b0 + j / 2, lo + (j % 2 ? 12 : 0), .42);
        else if (s === 'levare') for (let j = 0; j < 4; j++) nota(s, b0 + j + .5, lo + (j === 3 ? 12 : 0), .4);
        else if (s === 'bassop') for (let j = 0; j < 8; j++) nota(s, b0 + j / 2, lo + (j === 7 ? 7 : 0), .46, j % 2 ? .8 : 1);
        else if (s === 'bassol') { nota(s, b0, lo, 1.4); nota(s, b0 + 1.5, lo, .5, .7); nota(s, b0 + 2, lo + 7, 1, .8); nota(s, b0 + 3, lo + (i % 2 ? 12 : 0), .9, .8); }
        else if (s === 'bassoh') for (const [b, k] of [[0, 0], [.75, 0], [1.5, 12], [2.25, 0], [3, 7], [3.5, 12]]) nota(s, b0 + b, lo + k, .4);
        else if (s === 'arp') for (let j = 0; j < 16; j++) nota(s, b0 + j / 4, [ch[0], ch[1], ch[2], ch[0] + 12][j % 4] + (j % 8 > 3 ? 12 : 0), .22, j % 4 ? .75 : 1);
        else if (s === 'pad') ch.forEach(m => nota(s, b0, m, 4)); 
        else if (s === 'brass') for (const [b, d] of [[0, .6], [1.5, .4], [2.5, .8]]) ch.forEach(m => nota(s, b0 + b, m, d));
        else if (s === 'epiano') { ch.forEach(m => nota(s, b0, m, 1.8)); nota(s, b0 + 2, ch[0] + 12, 1, .7); ch.slice(1).forEach(m => nota(s, b0 + 2.5, m, 1.4, .7)); }
        else if (s === 'piano') for (const b of [0, .75, 1.5, 2.5, 3.25]) ch.forEach(m => nota(s, b0 + b, m + (b > 2 ? 12 : 0), .5, b ? .85 : 1));
        else if (s === 'pulita') [0, 1, 2, 3, 2, 1, 2, 1].forEach((k, j) => nota(s, b0 + j / 2, [ch[0] - 12, ...ch][k], 1, j ? .8 : 1));
        else if (s === 'chitarra') [0, 2, 3, 2, 1, 2, 3, 1].forEach((k, j) => nota(s, b0 + j / 2, [...ch, ch[0] + 12][k], .5));
        else if (s === 'distorta') for (const [b, d] of [[0, 1.4], [1.5, .9], [2.5, 1.4]]) for (const k of [0, 7, 12]) nota(s, b0 + b, inOtt(A.r, 40) + k, d);
        else if (s === 'palm') for (let j = 0; j < 8; j++) for (const k of [0, 7]) nota(s, b0 + j / 2, inOtt(A.r, 40) + k, .3, j % 4 ? .8 : 1);
        else if (s === 'riff' || s === 'riffo') {
          const R = B.riff.split('|'); let b = b0;
          for (const tok of R[i % R.length].split(' ')) { const [k, d] = tok.split(':').map(Number); if (s === 'riff') { nota('distorta', b, inOtt(A.r, 40) + k, d * .85); nota('distorta', b, inOtt(A.r, 40) + k + 7, d * .85, .7); nota('bassop', b, lo + k, d * .9); } else nota('leslie', b, inOtt(A.r, 52) + k, d * .85, .6); b += d; }
        } else if (s === 'potenza') for (const [b, d] of i % 2 ? [[0, 1.9], [2, .4], [2.5, .4], [3, .9]] : [[0, 2.8], [3, .4], [3.5, .45]]) for (const k of [0, 7, 12]) nota('distorta', b0 + b, inOtt(A.r, 40) + k, d);
        else if (s === 'galoppo') for (let j = 0; j < 4; j++) for (const [b, d] of [[0, .4], [.5, .2], [.75, .2]]) for (const k of [0, 7]) nota('palm', b0 + j + b, inOtt(A.r, 40) + k, d, b ? .8 : 1.1);
        else if (s === 'boogie') for (let j = 0; j < 8; j++) for (const k of [0, j % 4 > 1 ? 9 : 7]) nota('distorta', b0 + j / 2, inOtt(A.r, 40) + k, .36, j % 2 ? .75 : 1);
        else if (s === 'bassf') [0, 0, 12, 7, 0, 7, 12, 7].forEach((k, j) => nota('bassop', b0 + j / 2, lo + k, .46, j % 2 ? .85 : 1));
        else if (s === 'hammond') ch.forEach(m => { nota(s, b0, m, 2.9); nota(s, b0 + 3, m, .9, .9); });
        else if (s === 'vinile') ev.push({ t: b0 * q, b: 'vinile', v: .5 });
        else if (['lead', 'solo', 'super', 'organo', 'campane', 'leslie'].includes(s) && mb) {
          let b = b0; for (const tok of mb[i % mb.length].split(' ')) { const [p, d] = tok.split(':'); if (p !== '-') nota(s, b, midi(p), +d * .95); b += +d; }
          if (Math.abs(b - b0 - 4) > 1e-6) throw new Error(`${mel}: la battuta ${i % mb.length + 1} dura ${b - b0} battiti`);
        } else throw new Error(`${id}: che cos'è «${s}»?`);
      }
    }
  });
  return { ev, len: b0 * q, q, kit: B.kit };
}

const SR = 32000, hz = m => 440 * Math.pow(2, (m - 69) / 12);
// i colpi di batteria, campione per campione
function kitOf(A, kit) {
  const mk = (sec, f) => { const n = SR * sec | 0, b = A.createBuffer(1, n, SR), d = b.getChannelData(0); let lp = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; lp += .35 * (w - lp); d[i] = f(i / SR, w, w - lp, lp); } return b; };
  const el = kit === 'elettronica' || kit === 'dance', gate = kit === 'gated'; let ph = 0, p2 = 0, p3 = 0;
  return {
    kick: mk(.4, t => { ph += 6.283 * (el ? 48 + 190 * Math.exp(-t * 38) : 55 + 110 * Math.exp(-t * 45)) / SR; return Math.tanh(Math.sin(ph) * 1.7) * Math.exp(-t * (el ? 7.5 : 11)) * Math.min(1, t * 900); }),
    // il rullante degli anni 80: una coda larga di riverbero, tagliata di netto
    snare: mk(gate ? .36 : .28, (t, w, hi) => { p2 += 6.283 * (175 + 60 * Math.exp(-t * 40)) / SR; return Math.sin(p2) * Math.exp(-t * 20) * .7 + (gate ? (w * .5 + hi * .3) * (t < .24 ? .75 - t : .5 * Math.exp(-(t - .24) * 70)) : (w * .45 + hi * .45) * Math.exp(-t * 17)); }),
    clap: mk(.3, (t, w, hi, lo) => (hi * .5 + lo * .9) * (t < .03 ? 1 - (t % .01) * 80 : Math.exp(-(t - .03) * 16))),
    tom: mk(.4, t => { p3 += 6.283 * (85 + 70 * Math.exp(-t * 18)) / SR; return Math.sin(p3) * Math.exp(-t * 9) * Math.min(1, t * 700); }),
    hat: mk(.07, (t, w, hi) => hi * Math.exp(-t * 75)), open: mk(.28, (t, w, hi) => hi * Math.exp(-t * 13)), crash: mk(1.8, (t, w, hi) => hi * Math.exp(-t * 2.6)),
    vinile: mk(3.2, (t, w, hi, lo) => lo * .02 + (Math.random() < .0004 ? w * .5 : 0)),
  };
}
// incide un brano: lo calcola tutto prima, fuori dal tempo reale, e restituisce il nastro pronto da suonare
export async function incidi(id) {
  const P = partitura(id), A = new OfflineAudioContext(2, Math.ceil((P.len + 2.5) * SR), SR), K = kitOf(A, P.kit);
  const g = (v, to) => { const x = A.createGain(); x.gain.value = v; if (to) x.connect(to); return x; }, fil = (type, f, to, q = .7, db = 0) => { const x = A.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; x.gain.value = db; x.connect(to); return x; };
  const comp = A.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.connect(A.destination);
  const mix = g(.8, comp), rev = A.createConvolver(), ib = A.createBuffer(2, SR * 1.6, SR);
  for (let c = 0; c < 2; c++) { const d = ib.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); }
  rev.buffer = ib; rev.connect(g(.5, mix));
  const eco = A.createDelay(1); eco.delayTime.value = P.q * .75; const fb = g(.35, eco); eco.connect(fb); eco.connect(g(.6, mix));
  const dist = (drive, out) => { const s = A.createWaveShaper(), n = 1024, c = new Float32Array(n); for (let i = 0; i < n; i++) c[i] = Math.tanh((i / n * 2 - 1) * drive); s.curve = c; s.connect(fil('highpass', 90, fil('peaking', 1500, fil('lowpass', 3600, out), 1, 4))); return s; };
  const cab = g(.18, mix); cab.connect(g(.25, rev)); const sl = g(.26, mix); sl.connect(g(.4, eco)); sl.connect(g(.35, rev));
  const og = g(.2, mix); og.connect(g(.3, rev)); const os = g(.26, mix); os.connect(g(.35, rev));
  const bus = { dist: dist(5, cab), solo: dist(4, sl), org: dist(1.8, og), orgs: dist(2.2, os) }, voci = {};
  const uscita = w => voci[w] ||= (() => { const V = VOCI[w], x = g(1, V.bus ? bus[V.bus] : mix); if (V.eco) x.connect(g(V.eco, eco)); if (V.rev) x.connect(g(V.rev, rev)); return x; })();
  const metti = e => {
    if (e.b) { const s = A.createBufferSource(); s.buffer = K[e.b]; const x = g(e.v, mix); if (e.b === 'snare' || e.b === 'clap') x.connect(g(.2, rev)); s.connect(x); s.start(e.t); return; }
    const V = VOCI[e.w], x = A.createGain(), f = A.createBiquadFilter(), v = V.v * e.v, fine = e.t + Math.max(e.d, V.a + .01), end = fine + V.r;
    x.gain.setValueAtTime(0, e.t); x.gain.linearRampToValueAtTime(v, e.t + V.a);
    if (V.dec) x.gain.setTargetAtTime(v * .08, e.t + V.a, V.dec / 2.5); 
    x.gain.setTargetAtTime(0, fine, V.r / 4);
    f.type = 'lowpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(V.f[0], e.t); f.frequency.exponentialRampToValueAtTime(V.f[1], e.t + V.f[2]);
    f.connect(x).connect(uscita(e.w));
    let lg = null; if (V.vib && e.d > .35) { const l = A.createOscillator(); lg = A.createGain(); l.frequency.value = 5.3; lg.gain.setValueAtTime(0, e.t); lg.gain.linearRampToValueAtTime(V.vib * 9, e.t + Math.min(e.d, .6)); l.connect(lg); l.start(e.t); l.stop(end); }
    for (const [type, semi, det, forza] of V.o) { const o = A.createOscillator(); o.type = type; o.frequency.value = hz(e.m + semi); o.detune.value = det; lg?.connect(o.detune); o.connect(g(forza, f)); o.start(e.t); o.stop(end); }
  };
  // le note si mettono in coda un secondo alla volta: tutte insieme il calcolo sarebbe lentissimo
  P.ev.sort((a, b) => a.t - b.t); let k = 0; const coda = t => { while (k < P.ev.length && P.ev[k].t < t + 1.1) metti(P.ev[k++]); };
  coda(0); for (let t = 1; t < P.len; t++) A.suspend(t).then(() => { coda(t); A.resume(); });
  const b = await A.startRendering(); let top = 0; // stesso volume per tutti i nastri
  for (let c = 0; c < 2; c++) for (const v of b.getChannelData(c)) if (Math.abs(v) > top) top = Math.abs(v);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= .85 / (top || 1); }
  return b;
}

// ---------- dal programma al file ----------
if (typeof process !== 'undefined') {
  const { createRequire } = await import('node:module'), { spawnSync } = await import('node:child_process'), { readFileSync, mkdirSync } = await import('node:fs');
  const { chromium } = createRequire(import.meta.url)('playwright'), url = f => new URL(f, import.meta.url), out = url('../web/audio/nastri/').pathname; mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), ids = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(BRANI);
  for (const id of ids) {
    const p = await b.newPage(); await p.route('http://nastri/**', r => { const f = new URL(r.request().url()).pathname; r.fulfill(f === '/' ? { contentType: 'text/html', body: '' } : { contentType: 'text/javascript', body: readFileSync(url('..' + f)) }); });
    await p.goto('http://nastri/');
    const raw = await p.evaluate(async id => {
      const B = await (await import('/tools/brani.mjs')).incidi(id), n = B.length, L = B.getChannelData(0), R = B.getChannelData(1), i16 = new Int16Array(n * 2); for (let i = 0; i < n; i++) { i16[2 * i] = L[i] * 32767; i16[2 * i + 1] = R[i] * 32767; }
      let s = ''; const u = new Uint8Array(i16.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s);
    }, id);
    const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', SR, '-ac', 2, '-i', '-', '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', SR, '-b:a', '80k', '-metadata', 'title=' + id, out + id + '.mp3'], { input: Buffer.from(raw, 'base64') });
    console.log(id, r.status === 0 ? 'inciso' : String(r.stderr)); await p.close();
  }
  await b.close();
}
