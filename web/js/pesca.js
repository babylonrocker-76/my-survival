// La pesca: canne, esche, pesci, quanto abboccano, la lotta col pesce e il disegno di lenza e galleggiante.
// La logica che tocca la partita (zaino, tempo, pannello) sta in game.js, sezione «pesca».

// reach: fin dove lanci (m) · kg: il peso che la lenza regge senza fatica · reel: ha il mulinello, quindi può dare filo a un pesce che scappa
export const CANNE = {
  canna_pesca: { reach: 14, kg: 5, reel: 34, col: '#2b3440' },
  canna_impro: { reach: 6, kg: 1.8, reel: 0, col: '#7a5a34' },
};
// n: quante volte si innesca con un pezzo · lure: esca finta, non si consuma (si perde solo se si strappa la lenza)
export const ESCHE = {
  vermi: { n: 1, d: 'Vanno bene quasi per tutto' }, cucchiaino: { lure: 1, d: 'Per i predatori: lo lanci e lo recuperi. Vuole una canna col mulinello' },
  pesce: { n: 4, d: 'A pezzi, per lucci, siluri e bottatrici' }, carne: { n: 6, d: 'Per siluri, anguille e bottatrici, soprattutto di notte' },
  polenta: { n: 8, d: 'L\'esca di una volta per carpe, barbi e cavedani' }, pane: { n: 8, d: 'Per carpe, cavedani e scardole' },
  bacche: { n: 4, d: 'Ai cavedani piacciono' }, cracker: { n: 4, d: 'Meglio di niente' },
};
export const ACQUE = { roggia: 'Roggia o torrente', fiume: 'Fiume', lago: 'Lago', stagno: 'Laghetto o stagno', monte: 'Acqua di montagna' };
// kg: [minimo, massimo] · dove: quanto è comune in ogni acqua · esca: quanto gli piace · ore: moltiplicatori notte / alba e tramonto / giorno
// forza: quanto tira per il suo peso · c: [dorso, fianco] · l: quanto è allungato
export const PESCI = {
  cavedano: { n: 'Cavedano', un: 'un cavedano', kg: [.2, 2.4], dove: { roggia: 4, fiume: 5, lago: 3, stagno: 1 }, esca: { vermi: 1, pane: 1.2, bacche: 1.6, polenta: 1.1, cracker: .7, cucchiaino: .4 }, ore: [.5, 1.2, 1], forza: 1, c: ['#5d6455', '#c9c6ae'], l: 1 },
  trota: { n: 'Trota fario', un: 'una trota fario', kg: [.15, 1.6], dove: { roggia: 2.5, fiume: 1, monte: 6 }, esca: { vermi: 1.3, cucchiaino: 1.5, pesce: .3 }, ore: [.5, 1.6, .9], forza: 1.3, c: ['#6b5a34', '#d3b56c'], l: 1, pt: '#a63a2a' },
  marmorata: { n: 'Trota marmorata', un: 'una trota marmorata', kg: [.5, 7], dove: { fiume: 1.1, lago: .4 }, esca: { vermi: .7, cucchiaino: 1.4, pesce: 1.4 }, ore: [.7, 1.8, .7], forza: 1.35, c: ['#5c6048', '#b8b48c'], l: 1.05, pt: '#4a4a34' },
  salmerino: { n: 'Salmerino', un: 'un salmerino', kg: [.15, 1.2], dove: { monte: 2.5, lago: .2 }, esca: { vermi: 1.1, cucchiaino: 1.3 }, ore: [.4, 1.4, 1], forza: 1.2, c: ['#3f5a56', '#d98a54'], l: 1, pt: '#efd9b0' },
  persico: { n: 'Pesce persico', un: 'un pesce persico', kg: [.1, 1.1], dove: { lago: 5, stagno: 2, fiume: 1.2 }, esca: { vermi: 1.4, cucchiaino: 1.1, pesce: .5 }, ore: [.1, 1.2, 1.2], forza: 1, c: ['#5a6638', '#c2b260'], l: .85, bande: '#3b4426', pinne: '#c9532d' },
  lavarello: { n: 'Lavarello', un: 'un lavarello', kg: [.25, 1.5], dove: { lago: 3 }, esca: { vermi: 1, cucchiaino: .3 }, ore: [.6, 1.2, 1], fondo: 1, forza: .9, c: ['#6d7f86', '#dfe5e2'], l: 1 },
  bottatrice: { n: 'Bottatrice', un: 'una bottatrice', kg: [.3, 2.5], dove: { lago: 2.2, fiume: .5 }, esca: { vermi: 1.1, pesce: 1.7, carne: 1.4 }, ore: [2.4, 1.2, .15], forza: .8, c: ['#5e5333', '#a8965f'], l: 1.25 },
  luccio: { n: 'Luccio', un: 'un luccio', kg: [.8, 11], dove: { lago: 1.6, fiume: .8, stagno: 1.2 }, esca: { pesce: 2.2, cucchiaino: 1.7, vermi: .1, carne: .3 }, ore: [.3, 1.5, 1], forza: 1.25, c: ['#4c5a34', '#a9ad6c'], l: 1.35, pt: '#d3d0a0' },
  tinca: { n: 'Tinca', un: 'una tinca', kg: [.3, 2.8], dove: { stagno: 3, lago: 1.4, roggia: .4 }, esca: { vermi: 1.3, polenta: 1, pane: .7 }, ore: [1, 1.5, .6], forza: 1.05, c: ['#3f4f2c', '#8c8a45'], l: .85 },
  carpa: { n: 'Carpa', un: 'una carpa', kg: [1, 14], dove: { stagno: 3, lago: 1.5, fiume: .7 }, esca: { polenta: 1.7, pane: 1.2, vermi: .6, cracker: .6 }, ore: [1, 1.4, .8], forza: 1.2, c: ['#6a5630', '#c79f56'], l: .8 },
  scardola: { n: 'Scardola', un: 'una scardola', kg: [.1, .8], dove: { stagno: 3.5, lago: 2, roggia: 1 }, esca: { pane: 1.4, vermi: .9, polenta: .9, cracker: 1, bacche: .4 }, ore: [.2, 1, 1.2], forza: .8, c: ['#5c6a55', '#d8cd96'], l: .8, pinne: '#c4482f' },
  barbo: { n: 'Barbo', un: 'un barbo', kg: [.4, 3.8], dove: { fiume: 2.6 }, esca: { vermi: 1.3, polenta: 1.4, pane: .5, carne: .4 }, ore: [1.2, 1.4, .7], forza: 1.4, c: ['#665c38', '#c7b783'], l: 1.05 },
  anguilla: { n: 'Anguilla', un: 'un\'anguilla', kg: [.2, 1.8], dove: { roggia: 1, fiume: .8, lago: .9, stagno: 1 }, esca: { vermi: 1.4, carne: 1.3, pesce: 1 }, ore: [2.6, 1, .05], forza: 1.3, c: ['#3c3a2a', '#8f8558'], l: 1.9 },
  siluro: { n: 'Siluro', un: 'un siluro', kg: [3, 38], dove: { fiume: .35, lago: .25 }, esca: { pesce: 1.8, carne: 1.8, vermi: .35 }, ore: [2, 1.3, .4], fondo: 1, forza: 1, c: ['#33342e', '#87836c'], l: 1.3 },
};

// prof: quanto stanno a galla / a mezz'acqua / sul fondo · tocco: come si vede l'abboccata (giu: affonda, sale: il galleggiante si alza e si corica, corre: fila via di lato)
// svelto: quanto dura la finestra per ferrare · falsi: quante volte assaggia soltanto · freddo: quanto mangia con l'acqua gelida · salta: in fuga può saltare fuori
const MODI = {
  cavedano: { prof: [1, .8, .35], tocco: 'corre', svelto: .8, falsi: .4, freddo: .9 }, trota: { prof: [.8, 1, .5], tocco: 'corre', svelto: .75, falsi: .2, freddo: 1, salta: 1 },
  marmorata: { prof: [.3, .8, 1], tocco: 'giu', svelto: .9, falsi: .2, freddo: 1, salta: 1 }, salmerino: { prof: [.5, 1, .8], tocco: 'giu', svelto: .85, falsi: .25, freddo: 1, salta: 1 },
  persico: { prof: [.3, 1, .8], tocco: 'giu', svelto: .95, falsi: .35, freddo: .9 }, lavarello: { prof: [.15, .6, 1], tocco: 'sale', svelto: .75, falsi: .35, freddo: 1 },
  bottatrice: { prof: [0, .15, 1.2], tocco: 'giu', svelto: 1.3, falsi: .15, freddo: 1.2 }, luccio: { prof: [.6, 1, .5], tocco: 'giu', svelto: 1.1, falsi: .15, freddo: .9, salta: 1 },
  tinca: { prof: [0, .2, 1.1], tocco: 'sale', svelto: 1, falsi: .5, freddo: .4 }, carpa: { prof: [.25, .4, 1.1], tocco: 'sale', svelto: 1, falsi: .5, freddo: .45 },
  scardola: { prof: [1.1, .7, .1], tocco: 'corre', svelto: .8, falsi: .5, freddo: .5 }, barbo: { prof: [0, .15, 1.2], tocco: 'giu', svelto: .9, falsi: .3, freddo: .7 },
  anguilla: { prof: [0, .1, 1.2], tocco: 'corre', svelto: 1.2, falsi: .4, freddo: .4 }, siluro: { prof: [.1, .6, 1], tocco: 'giu', svelto: 1.3, falsi: .1, freddo: .5 },
};
export const PROF = ['A galla', 'A mezz\'acqua', 'Sul fondo'];
const strato = (id, i, T) => Math.min(1.2, MODI[id].prof[i] * (T < 5 ? [.6, .95, 1.2][i] : 1)); // col gelo scendono

// da quante caselle d'acqua ci sono in ogni direzione (raggi in metri, a coppie opposte) si capisce che acqua è
export function cheAcqua(raggi, quota) {
  const assi = [0, 1, 2, 3].map(i => raggi[i] + raggi[i + 4]), corto = Math.min(...assi), lungo = Math.max(...assi);
  if (quota > 900) return 'monte';
  const k = raggi.indexOf(Math.max(...raggi)), largo = Math.max(...raggi.filter((_, i) => i !== k && i !== (k + 4) % 8)); // dalla riva: tanta acqua anche fuori dalla direzione più lunga
  if (corto >= 125 || largo >= 130) return 'lago';
  if (lungo < 110 && corto >= 7 && lungo < corto * 3.5) return 'stagno';
  return corto >= 9 ? 'fiume' : 'roggia';
}
const fascia = h => h < 6.5 || h >= 18.5 ? 0 : h < 9 || h >= 15.5 ? 1 : 2; // dicembre: alba e tramonto sono qui
// o.prof: 0 a galla, 1 a mezz'acqua, 2 sul fondo; null: alla profondità giusta per ognuno. Dove l'acqua è bassa conta poco
function peso(id, o) {
  const p = PESCI[id], w = [0, 1, 2].map(i => strato(id, i, o.T)), z = o.prof == null ? Math.max(...w) : w[o.prof];
  return (p.dove[o.acqua] || 0) * (p.esca[o.esca] || 0) * p.ore[fascia(o.ora)] * (p.fondo ? Math.min(1, o.fondo / 9) : 1) * (o.fondo < 4 ? Math.max(.7, z) : z) * (o.T < 5 ? MODI[id].freddo : 1);
}
// a che profondità conviene pescare, con questa esca e a quest'ora
export function doveStanno(o) { const t = [0, 1, 2].map(prof => Object.keys(PESCI).reduce((a, id) => a + peso(id, { ...o, prof }), 0)); return t.indexOf(Math.max(...t)); }
// abboccate al minuto di gioco. o: { acqua, esca, ora, fondo: metri dalla riva più vicina, T, pioggia, stufo: pesci già presi qui da poco, lv }
export function abbocco(o) {
  let s = 0; for (const id of Object.keys(PESCI)) s += peso(id, o);
  if (!s) return 0;
  return .024 * Math.min(1.7, .12 + s / 8) * (.75 + .45 * Math.min(1, o.fondo / 8)) * (o.T < 0 ? .8 : 1) * (o.pioggia > .05 ? 1.15 : 1) * Math.pow(.75, o.stufo) * (1 + .1 * o.lv);
}
export const giudizio = r => r <= 0 ? 'Con quest\'esca qui non abbocca niente' : r < .014 ? 'Poche speranze' : r < .024 ? 'Si può provare' : r < .034 ? 'Buono' : 'Ottimo: è il momento giusto';
// chi ha abboccato, e quanto pesa: i grossi sono rari, un po' meno lontano dalla riva e per chi è bravo
export function chiAbbocca(o, R = Math.random) {
  const L = Object.keys(PESCI).map(k => [k, peso(k, o)]); let t = L.reduce((a, [, w]) => a + w, 0) * R(), id = L.find(l => l[1] > 0)[0];
  for (const [k, w] of L) if (w > 0 && (t -= w) <= 0) { id = k; break; }
  const [a, b] = PESCI[id].kg, e = 3.6 - Math.min(1, o.fondo / 10) - (o.lv >= 5 ? .7 : 0);
  return { id, kg: Math.round((a + (b - a) * Math.pow(R(), e)) * 100) / 100 };
}
export const porzioni = kg => Math.max(1, Math.min(24, Math.round(kg * .6 / .4))); // pulito: teste, lische e interiora non si mangiano
export const finestra = (lv, id) => (.85 + .08 * lv) * (id ? MODI[id].svelto : 1); // secondi per ferrare
export const tocco = id => MODI[id].tocco;
// come si presenta l'abboccata. Torna { passi: [[che, secondi]], vero }: trema = piccoli colpi, mezza = affonda a metà e torna su, fermo = pausa. vero: alla fine mangia davvero
export function assaggi(f, lv, R = Math.random) {
  const passi = [], n = 1 + (R() < .55) + (R() < MODI[f.id].falsi) + (f.kg < .4 && R() < .4);
  for (let i = 0; i < n; i++) { passi.push(['trema', .35 + R() * 1.1]); if (R() < .3 + MODI[f.id].falsi * .5) passi.push(['mezza', .22 + R() * .2]); if (i < n - 1 || R() < .4) passi.push(['fermo', .3 + R() * 1.6]); }
  return { passi, vero: R() > MODI[f.id].falsi * (.75 - .07 * lv) };
}
export const reggeKg = (canna, lv) => CANNE[canna].kg * (1 + .08 * lv);
// quando lasci passare le ore: quanti ne porti a riva di quelli che abboccano
export const aRiva = (f, canna, lv, guadino) => Math.max(.05, Math.min(.95, (.45 + .06 * lv) - Math.max(0, f.kg * PESCI[f.id].forza / reggeKg(canna, lv) - .6) * .45 + (guadino ? .08 : 0)));

// ---------- il cucchiaino: lanci, lasci affondare, recuperi ----------
// d: metri da te · q: metri sotto il pelo dell'acqua · tira: secondi che recuperi senza fermarti · fermo: secondi che lo lasci andare giù · vivo: quanto sembra un pesciolino, 1..1.6
export const lancioMax = lv => 14 + 1.2 * lv; // metri, a piena forza
export const fondale = fondo => 1 + .35 * fondo; // metri d'acqua, da quanto è lontana la riva
export const nuovoSpin = d => ({ d, q: .1, tira: 0, fermo: 0, vivo: 1, v: 0 });
export function spin(L, dt, tira, fm) {
  if (tira) { if (L.fermo > .15 && L.fermo < 1.4 && L.d < 40) L.vivo = Math.min(1.6, L.vivo + .3); L.fermo = 0; L.tira += dt; } else { L.fermo += dt; if (L.fermo > .1) L.tira = 0; }
  L.vivo = Math.max(1, L.vivo - dt * .12); L.v += ((tira ? 1.25 : 0) - L.v) * Math.min(1, dt * 6); L.d -= L.v * dt;
  L.q = Math.max(.1, Math.min(fm, L.q + (tira ? -.3 : .8) * dt)); if (L.d < 5) L.q = Math.min(L.q, Math.max(.1, fm * L.d / 5)); // verso di te il filo lo porta su
  return L.q >= fm - .05 && !tira; // è posato sul fondo
}
export const stratoDi = (L, fm) => L.q < fm * .3 ? 0 : L.q < fm * .75 ? 1 : 2;
// come vuole il recupero ogni predatore: costante, a pause lunghe, a scatti
const GUSTO = { luccio: 'pausa', marmorata: 'pausa', persico: 'scatti' }, SPINTE = { costante: [.24, .1, .04], pausa: [.05, .75, .2], scatti: [.05, .32, .36] }; // al secondo mentre tiri, al secondo nella pausa breve, a ogni ripartenza
export const inseguitore = (f, R = Math.random) => ({ ...f, voglia: .25 + R() * .25, gap: 3.4, era: true, fermo: 0 });
// il predatore dietro al cucchiaino. Torna null, 'attacca' o 'via'
export function insegue(S, L, dt, tira, posato, vicino = 2.6) {
  const [a, b, c] = SPINTE[GUSTO[S.id] || 'costante'];
  if (tira) { if (!S.era && S.fermo > .15 && S.fermo < 1.3) S.voglia += c; S.fermo = 0; if (L.tira > .5) S.voglia += a * dt; }
  else { S.fermo += dt; S.voglia += (posato || S.fermo > 1.3 ? -.6 : S.fermo > .12 ? b : 0) * dt; }
  S.era = tira; S.voglia -= .1 * dt; S.gap += (3 - 2.2 * Math.max(0, Math.min(1, S.voglia)) - S.gap) * Math.min(1, dt * 2.5);
  return S.voglia >= 1 ? 'attacca' : S.voglia <= 0 || L.d < vicino ? 'via' : null;
}

// ---------- la lotta ----------
// presa: quanto è ben piantato l'amo, 0..1 (dipende da quando hai ferrato) · usura: quanto è rovinata la lenza, 0..1 · side: dove sta rispetto a te, in radianti circa
// salto: secondi che resta per aria · vista: quante volte, arrivato vicino, ti ha visto ed è ripartito
export function nuovaLotta(f, dist, canna, lv, presa = .8, R = Math.random) {
  return { ...f, lv, presa, usura: 0, salto: 0, vista: 0, stam: 1, ten: .35, fuga: true, ft: .8 + R() * .8, over: 0, molle: 0, side: 0, sv: R() < .5 ? -.8 : .8, d: Math.max(2.5, dist), d0: Math.max(2.5, dist),
    F: Math.min(2.3, f.kg * PESCI[f.id].forza / reggeKg(canna, lv)), reel: CANNE[canna].reel, max: CANNE[canna].reel || CANNE[canna].reach + 2.5 };
}
// un passo della lotta. tira: stai recuperando. piega: da che parte tieni la canna (-1, 0, 1, nel verso di side): va tenuta contro la fuga.
// Torna null, 'preso', 'rotta' (la lenza si spezza) o 'slamato'; f.ev: quello che è appena successo ('salta', 'vista', 'ostacolo')
export function lotta(f, dt, tira, piega = 0, R = Math.random) {
  f.ev = null; f.ft -= dt;
  if (f.ft <= 0) {
    f.fuga = !f.fuga && R() < .3 + .7 * f.stam; f.ft = f.fuga ? (.8 + R() * 1.5) * (.45 + .55 * f.stam) : .7 + R() * 1.2;
    if (f.fuga) { f.sv = (R() < .5 ? -1 : 1) * (.45 + R() * .55); if (MODI[f.id].salta && f.stam > .25 && f.d > 3.5 && R() < .3) { f.salto = .75; f.ev = 'salta'; } }
  }
  // a due passi da te ti vede, e riparte con quello che gli resta
  if (f.d < 3.2 && !f.fuga && f.vista < (f.kg > 2 ? 2 : f.kg > .35 ? 1 : 0)) { f.vista++; f.fuga = true; f.ft = .9 + R() * .7; f.sv = R() < .5 ? -1 : 1; f.stam = Math.min(1, f.stam + .16); f.ev = 'vista'; }
  const v = .45 + .55 * f.stam, fine = f.d >= f.max - .05 && f.fuga && !tira, contro = f.fuga ? -piega * Math.sign(f.sv) : 0; // fine: non c'è più filo da dare
  const t = tira ? .42 + .36 * f.F * v * (f.fuga ? 2 : 1) + (f.fuga ? .12 : 0) : f.fuga ? .16 + .3 * f.F * v + (fine ? .8 * f.F * v : 0) + (contro > 0 ? .05 : 0) : .02;
  f.ten += (t - f.ten) * Math.min(1, dt * (tira ? 2.6 : 2.8)); f.ten = Math.max(0, Math.min(1.15, f.ten));
  if (tira) f.d -= dt * (f.fuga ? .2 : 1.7) / (.55 + f.F * v); else if (f.fuga) f.d = Math.min(f.max, f.d + dt * (.9 + 1.5 * f.F * v) * (contro > 0 ? .8 : 1)); else f.d += dt * .12;
  f.d = Math.max(1, f.d);
  f.stam = Math.max(0, f.stam - dt * ((f.fuga ? .085 : .015) + (tira ? .06 : 0)) * (contro > 0 ? 1.7 : contro < 0 ? .6 : 1) / (.45 + .8 * f.F));
  f.side += (f.fuga ? f.sv * (contro > 0 ? .15 : contro < 0 ? 1.3 : 1) * dt * (.55 + .5 * v) : -f.side * dt * .5); f.side = Math.max(-1.3, Math.min(1.3, f.side));
  if (Math.abs(f.side) > .95) { if (!f.osta) f.ev = 'ostacolo'; f.osta = 1; f.usura += dt * (.1 + .14 * f.ten); } else if (Math.abs(f.side) < .7) f.osta = 0; // sassi, rami, lo scafo: la lenza sfrega
  if (f.ten > .84) f.usura += dt * .09;
  if (f.salto > 0) { f.salto -= dt; if (f.ten > .5 || tira) f.presa -= dt * .8; } // in aria, a lenza tesa, scuote la testa e si libera
  if (tira && f.fuga) f.presa -= dt * .2 * (1 - .1 * f.lv); // tirare mentre scappa allarga il buco: vale per tutti, anche per i piccoli
  if (f.ten > .8) f.presa -= dt * .05;
  f.over = f.ten >= .97 ? f.over + dt : Math.max(0, f.over - dt); f.molle = f.ten < .1 ? f.molle + dt : Math.max(0, f.molle - dt * 2);
  if (f.over > .6 * (1 - .8 * f.usura) || f.usura >= 1) return 'rotta';
  if (f.presa <= 0 || f.molle > .9 + 1.1 * f.presa) return 'slamato';
  return f.d <= 1.3 ? 'preso' : null;
}

// ---------- disegno ----------
// il pesce di profilo, col muso a destra. w: lunghezza in px
export function drawPesce(c, id, x, y, w) {
  const p = PESCI[id], h = w * .27 / p.l, fin = p.pinne || p.c[0]; c.save(); c.translate(x, y); c.lineJoin = 'round';
  const corpo = () => { c.beginPath(); c.moveTo(w * .5, 0); c.bezierCurveTo(w * .3, -h * .75, -w * .1, -h * .8, -w * .36, -h * .14); c.lineTo(-w * .36, h * .14); c.bezierCurveTo(-w * .1, h * .8, w * .3, h * .7, w * .5, 0); c.closePath(); };
  c.fillStyle = fin; c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = Math.max(1, w * .012);
  c.beginPath(); if (id === 'anguilla') { c.moveTo(-w * .3, 0); c.quadraticCurveTo(-w * .45, -h * .5, -w * .55, 0); c.quadraticCurveTo(-w * .45, h * .5, -w * .3, 0); } else { c.moveTo(-w * .33, 0); c.lineTo(-w * .54, -h * .62); c.lineTo(-w * .47, 0); c.lineTo(-w * .54, h * .62); } c.closePath(); c.fill(); c.stroke();
  const dx = id === 'luccio' ? -.2 : .02; c.beginPath(); c.moveTo(w * (dx + .1), -h * .5); c.lineTo(w * (dx - .02), -h * .95); c.lineTo(w * (dx - .14), -h * .42); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-w * .08, h * .45); c.lineTo(-w * .16, h * .85); c.lineTo(-w * .2, h * .38); c.closePath(); c.fill(); c.stroke();
  corpo(); const g = c.createLinearGradient(0, -h * .6, 0, h * .6); g.addColorStop(0, p.c[0]); g.addColorStop(.55, p.c[1]); g.addColorStop(1, '#ece6d2'); c.fillStyle = g; c.fill();
  c.save(); c.clip();
  if (p.bande) { c.fillStyle = p.bande; c.globalAlpha = .6; for (let i = 0; i < 5; i++) c.fillRect(w * (.2 - i * .11), -h, w * .035, h * 1.35); c.globalAlpha = 1; }
  if (p.pt) { c.fillStyle = p.pt; for (let i = 0; i < 22; i++) { c.beginPath(); c.arc(w * (.28 - (i * 7 % 22) / 22 * .6), h * (-.38 + (i * 5 % 9) / 9 * .6), Math.max(.8, w * .009), 0, 7); c.fill(); } }
  c.restore(); corpo(); c.stroke();
  c.beginPath(); c.arc(w * .33, 0, h * .5, -1.1, 1.1); c.stroke(); // branchia
  c.fillStyle = '#f2ecd8'; c.beginPath(); c.arc(w * .41, -h * .13, Math.max(1.6, w * .02), 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(w * .413, -h * .13, Math.max(.9, w * .011), 0, 7); c.fill();
  if (p === PESCI.siluro || p === PESCI.barbo || p === PESCI.bottatrice) { c.strokeStyle = p.c[0]; c.beginPath(); c.moveTo(w * .46, h * .12); c.quadraticCurveTo(w * .5, h * .6, w * .4, h * .8); c.stroke(); }
  c.restore();
}
function cerchi(c, x, y, r, k, col = '220,235,240') { for (let i = 0; i < 2; i++) { const q = (k + i * .5) % 1; c.strokeStyle = `rgba(${col},${.55 * (1 - q)})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, r * (.3 + q), r * (.3 + q) * .75, 0, 0, 7); c.stroke(); } }
// o: { fase, k: 0..1 del lancio, a: direzione della canna, me: [x, y], at: [x, y] galleggiante o pesce, s, now, canna, lure, f: la lotta, buio,
//   passo: trema | mezza | fermo durante gli assaggi, tocco: giu | sale | corre, piega: da che parte tieni la canna, segno: mostra il «!»,
//   spin: { q: 0..1 quanto è a fondo, segue: l'inseguitore } col cucchiaino in acqua, mira: { d, forza } mentre scegli il lancio }
export function drawLenza(c, o) {
  const { me, at, s, now } = o, T = now / 1000, C = CANNE[o.canna], piega = o.f ? Math.min(1, o.f.ten) : 0, su = o.f?.salto > 0 ? Math.sin(Math.min(1, o.f.salto / .75) * Math.PI) : 0, L = s * (o.canna === 'canna_impro' ? 1.9 : 2.3);
  const hx = me[0] + Math.cos(o.a) * s * .45, hy = me[1] + Math.sin(o.a) * s * .45, sw = o.fase === 'lancio' ? Math.sin(o.k * Math.PI) * -.9 : o.fase === 'carica' ? -.3 - 1.7 * o.mira.forza : 0, a = o.a + sw + (o.piega || 0) * .55;
  const la = Math.atan2(at[1] - hy, at[0] - hx), ta = a + Math.atan2(Math.sin(la - a), Math.cos(la - a)) * piega * .8, l = L * (1 - .18 * piega);
  const mx = hx + Math.cos(a) * L * .55, my = hy + Math.sin(a) * L * .55, tx = hx + Math.cos(ta) * l, ty = hy + Math.sin(ta) * l;
  c.save(); c.lineCap = 'round';
  // il filo: molle quando aspetti, teso quando il pesce tira
  if (o.mira) { // dove cade: una linea leggera, e il cerchio all'altezza della forza che hai
    const x = me[0] + Math.cos(o.a) * o.mira.d * s, y = me[1] + Math.sin(o.a) * o.mira.d * s; c.strokeStyle = 'rgba(245,248,250,.45)'; c.lineWidth = 1.5; c.setLineDash([s * .25, s * .3]); c.beginPath(); c.moveTo(me[0] + Math.cos(o.a) * L, me[1] + Math.sin(o.a) * L); c.lineTo(x, y); c.stroke(); c.setLineDash([]);
    c.strokeStyle = o.fase === 'carica' ? '#ffd84a' : 'rgba(245,248,250,.6)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, s * .7, s * .52, 0, 0, 7); c.stroke(); }
  else if (o.fase !== 'preso') { const vola = o.fase === 'lancio' ? o.k : 1, ax = tx + (at[0] - tx) * vola, ay = ty + (at[1] - ty) * vola, sag = o.f ? (1 - piega) * s * .5 : s * .35;
    c.strokeStyle = o.f && piega > .85 ? '#ff8d6a' : o.buio ? 'rgba(235,238,240,.5)' : 'rgba(245,248,250,.8)'; c.lineWidth = Math.max(1, s * .035); c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo((tx + ax) / 2, (ty + ay) / 2 + sag, ax, ay); c.stroke();
    if (o.f) { // sotto il pelo dell'acqua: l'ombra del pesce che si dibatte
      const w = s * Math.min(2.6, .5 + .55 * Math.cbrt(o.f.kg) * 1.1), b = la + (o.f.fuga ? 0 : Math.PI) + Math.sin(T * (o.f.fuga ? 14 : 5)) * .25;
      cerchi(c, ax, ay, s * (o.f.fuga ? 1.1 : .7), T * (o.f.fuga ? 2.2 : 1)); c.save(); c.translate(ax, ay - su * s * .9); c.rotate(b); c.fillStyle = su ? PESCI[o.f.id].c[1] : 'rgba(10,22,28,.72)'; c.beginPath(); c.ellipse(0, 0, w * .5, w * .15, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-w * .42, 0); c.lineTo(-w * .72, -w * .16); c.lineTo(-w * .72, w * .16); c.closePath(); c.fill(); c.restore();
      if (o.f.fuga) { c.fillStyle = 'rgba(235,245,250,.75)'; for (let i = 0; i < 6; i++) { const q = (T * 2.5 + i / 6) % 1, an = i * 1.9; c.beginPath(); c.arc(ax + Math.cos(an) * s * q * .7, ay + Math.sin(an) * s * q * .5 - Math.sin(q * 3.14) * s * .35, Math.max(1, s * .05 * (1 - q)), 0, 7); c.fill(); } }
    } else { // il galleggiante, rosso e bianco
      const r = Math.max(3.2, s * .13), giu = o.fase === 'giu', tocca = o.fase === 'tocca', come = giu ? o.tocco : null, trema = tocca && o.passo === 'trema', mz = tocca && o.passo === 'mezza',
        dy = (trema ? Math.abs(Math.sin(T * 11)) * r * .6 : 0) + (mz ? r * .9 : 0) + Math.sin(T * 1.7) * .15 * r, dx = (trema ? Math.sin(T * 17) * r * .3 : 0) + (come === 'corre' ? r * 5 * Math.min(1, o.k * 1.6) : 0);
      if (o.fase !== 'lancio' && !(o.fase === 'spin' && o.spin.q > .3)) cerchi(c, ax + dx, ay, r * (giu ? 5 : trema || mz ? 3.4 : 2.6), T * (giu ? 2.4 : trema || mz ? 1.6 : .4));
      if (o.lure) {
        const q = o.spin?.q || 0, G = o.spin?.segue;
        if (G) { // l'ombra che lo segue, più netta quanto più è decisa
          const w = s * Math.min(2.6, .5 + .6 * Math.cbrt(G.kg)), on = Math.sin(T * 3.2) * .25, bx = ax + Math.cos(la + on * .5) * (G.gap * s + w * .4), by = ay + Math.sin(la + on * .5) * (G.gap * s + w * .4);
          c.save(); c.translate(bx, by); c.rotate(la + Math.PI + on * .6); c.fillStyle = `rgba(8,18,24,${(.35 + .4 * Math.min(1, G.voglia)) * (1 - .35 * q)})`; c.beginPath(); c.ellipse(0, 0, w * .5, w * .14, 0, 0, 7); c.fill(); c.translate(-w * .42, 0); c.rotate(Math.sin(T * 9) * .3); c.beginPath(); c.moveTo(0, 0); c.lineTo(-w * .3, -w * .16); c.lineTo(-w * .3, w * .16); c.closePath(); c.fill(); c.restore(); }
        if (!giu) { const lampo = .5 + .5 * Math.sin(T * (o.spin?.v > .3 ? 22 : 7)); c.globalAlpha = 1 - .5 * q; c.fillStyle = lampo > .55 ? '#ffffff' : '#aeb6bb'; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1; c.beginPath(); c.ellipse(ax, ay, r * (.5 + .5 * lampo), r * .5, la, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 1; }
        if (o.fase === 'spin') { const h = Math.max(44, s * 1.7), x = ax + s * 1.1, y = ay - h / 2; c.fillStyle = 'rgba(12,18,22,.7)'; c.beginPath(); c.roundRect(x - 5, y - 5, 10, h + 10, 5); c.fill(); c.fillStyle = '#8a6a44'; c.fillRect(x - 5, y + h, 10, 3); c.fillStyle = '#6fb0d0'; c.fillRect(x - 1, y, 2, h); c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(x, y + h * q, 4.5, 0, 7); c.fill(); } // quanto è a fondo
      }
      else if (come !== 'giu' || o.k < .12) { // coricato se il pesce alza il piombo, mezzo sotto se lo tira appena
        c.save(); c.translate(ax + dx, ay + dy); if (come === 'sale') c.rotate(1.35 * Math.min(1, o.k * 4)); if (come === 'corre') c.rotate(.6); const h = mz ? .45 : 1; c.beginPath(); c.rect(-r * 4, -r * 4, r * 8, r * (4 + (mz ? .1 : 4))); c.clip();
        c.strokeStyle = 'rgba(0,0,0,.65)'; c.lineWidth = 1.2; c.fillStyle = '#f4efe2'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#e2442c'; c.beginPath(); c.arc(0, 0, r, Math.PI, 0); c.fill(); c.beginPath(); c.moveTo(0, -r); c.lineTo(0, -r * (1 + h)); c.strokeStyle = '#e2442c'; c.lineWidth = Math.max(1.5, r * .3); c.stroke(); c.restore(); }
      if (giu && o.segno) { const q = 1 + .12 * Math.sin(T * 22); c.font = `800 ${Math.round(Math.max(26, s * .9) * q)}px "IBM Plex Sans", sans-serif`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,.85)'; c.strokeText('!', ax, ay - r * 2.4); c.fillStyle = '#ffd84a'; c.fillText('!', ax, ay - r * 2.4); }
    } }
  // la canna
  for (const [w, col] of [[.13, 'rgba(0,0,0,.5)'], [.075, C.col]]) { c.strokeStyle = col; c.lineWidth = Math.max(w > .1 ? 3.4 : 2, s * w); c.beginPath(); c.moveTo(hx - Math.cos(a) * s * .35, hy - Math.sin(a) * s * .35); c.quadraticCurveTo(mx, my, tx, ty); c.stroke(); }
  c.strokeStyle = '#c9a46a'; c.lineWidth = Math.max(3, s * .1); c.beginPath(); c.moveTo(hx - Math.cos(a) * s * .3, hy - Math.sin(a) * s * .3); c.lineTo(hx + Math.cos(a) * s * .05, hy + Math.sin(a) * s * .05); c.stroke();
  if (C.reel) { c.fillStyle = '#c3c8cc'; c.strokeStyle = '#16181a'; c.lineWidth = 1; c.beginPath(); c.arc(hx - Math.sin(a) * s * .12, hy + Math.cos(a) * s * .12, Math.max(2.2, s * .1), 0, 7); c.fill(); c.stroke(); }
  c.restore();
}
// quello che hai preso, in un riquadro sopra di te
export function drawPresa(c, x, y, id, t1, t2, record) {
  const w = 250, h = 128; x = Math.round(x - w / 2); y = Math.round(y - h);
  c.save(); c.fillStyle = 'rgba(15,16,18,.93)'; c.strokeStyle = record ? '#ffd84a' : '#d0643a'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x, y, w, h, 10); c.fill(); c.stroke();
  drawPesce(c, id, x + w / 2, y + 44, 150); c.textAlign = 'center'; c.fillStyle = '#f3ead6'; c.font = '700 16px "IBM Plex Sans", sans-serif'; c.fillText(t1, x + w / 2, y + 96); c.fillStyle = record ? '#ffd84a' : '#b9b2a3'; c.font = '13px "IBM Plex Sans", sans-serif'; c.fillText(t2, x + w / 2, y + 115); c.restore();
}
