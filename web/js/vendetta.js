// La vendetta: uccidere il capo di una banda ha un seguito. Era il fratello minore di chi comanda la banda più forte della zona,
// quella che tiene chiusa la statale sul lago (NORD, in societa.js). Da allora il personaggio è ricercato.
// Qui ci sono i tempi, i testi e il disegno del blocco; la logica sta in game.js (cerca «LA VENDETTA»).
// Come il resto della storia non nomina luoghi veri (vedi indizi.js).
import { drawSegno } from './societa.js';

const p = (...L) => L.map(t => `<p>${t}</p>`).join('');
export const NOTIZIA = 20 * 60;    // minuti prima che la notizia arrivi al fratello
export const TREGUA = 5 * 60;      // e dopo aver saputo di essere ricercato, prima che arrivino i primi
export const RIENTRO = 2 * 1440;   // il blocco sgombrato torna dopo due giorni
// ogni quanto ti trovano (minuti): sempre più spesso, da un giorno e mezzo fino a meno di uno
export const fraQuanto = (n, foes = 1, R = Math.random) => (34 - Math.min(18, n * 3) + R() * 10) * 60 / Math.max(.6, foes);
export const quanti = (n, facile) => Math.max(2, Math.min(4, 2 + Math.floor(n / 2)) - (facile ? 1 : 0));

export const FOTO = {
  t: 'La foto',
  html: (chi, banda) => p(`${chi} teneva una foto nel portafoglio, piegata in due. Due uomini su un pontile, con lo stesso naso e la stessa giacca. Il più giovane è lui.`,
    'Dietro, a penna: «Al mio fratellino. Se qualcuno ti tocca, scendo io.»', `Sotto la firma non c'è un nome. C'è un segno: tre onde. Non è quello di questa banda, ${banda}.`, 'La rimetti dov\'era. Poi ci ripensi, e la prendi.'),
  mio: 'Il capo della banda è morto, e l\'ho ucciso io. In tasca aveva una foto con suo fratello. Dietro c\'è scritto: «Se qualcuno ti tocca, scendo io.»',
};
export const RICERCATO = {
  t: 'Ricercato',
  html: dove => p('Un foglio inchiodato a un palo, scritto a mano. Altezza, giacca, andatura. Ci metti un momento a capire che la persona descritta sei tu.',
    '«Ha ammazzato mio fratello, che era il più piccolo. Chi me lo porta mangia per tutto l\'inverno. Chi lo nasconde fa la sua fine.» In fondo, tre onde.',
    `Un vecchio rallenta appena, passandoti accanto. «Quelli del Lago», dice senza guardarti. «Sono tanti. Hanno chiuso la statale lungo il lago, ${dove} da qui, dove la strada passa stretta fra la montagna e l'acqua. Chi li comanda lo chiamano il Maggiore. Non è un grado: era il maggiore dei due.»`)
    + '<p class="need"><strong>Da adesso ti cercano.</strong> I suoi uomini ti verranno dietro, all\'aperto e nelle case, e con te non tratteranno. Muoverti spesso, stare in alto o sull\'acqua li rallenta. Attento a chi incontri: qualcuno potrebbe venderti.</p>',
  mio: 'Sono ricercato. L\'uomo che ho ucciso era il fratello minore di quello che comanda sulla statale del lago. Lo chiamano il Maggiore. Ha promesso da mangiare per tutto l\'inverno a chi mi porta da lui.',
};
export const MAPPA = {
  t: 'Un foglio in tasca',
  html: p('Uno di quelli che ti cercavano ha in tasca il foglio con la tua descrizione. Dietro, a matita, una cartina: il lago, la montagna, una strada sola che ci passa in mezzo e una riga che la taglia.', 'Attorno alla riga hanno tratteggiato tutto quello che considerano loro.') + '<p class="need">Il loro territorio adesso è segnato sulle mappe (M).</p>',
  mio: 'Addosso a uno di quelli che mi cercano ho trovato una cartina. Adesso so dove stanno, e quanto è grande il pezzo di lago che si sono presi.',
};
export const ARRIVO = [
  '«È lui. È quello del foglio.» Escono allo scoperto senza fretta, come chi ti cercava da giorni.',
  'Un fischio, e un altro che risponde. Al braccio hanno tre onde azzurre: sono gli uomini del Maggiore.',
  '«Il Maggiore ti saluta.» Ti hanno trovato.',
  'Uno guarda un foglio, poi guarda te. Lo piega con calma e se lo rimette in tasca. Sono qui per te.'];
export const ALLA_PORTA = 'Da fuori una voce tranquilla: «Sappiamo che sei lì. Il Maggiore vuole vederti.» Ti hanno seguito fin qui.';
export const VENDUTO = 'Mentre parla ti guarda la giacca, poi le scarpe. Come se controllasse una lista. Meglio non restare qui a lungo.';
export const VIA_LIBERA = 'Al blocco non è rimasto nessuno: la statale è aperta. Ma non per molto, torneranno in forze.';
export const SBARRATA = k => `La strada finisce contro un muro di auto bruciate, fra la montagna e il lago. ${k === 2 ? 'Sono gli uomini del Maggiore, e ti stanno cercando: se ti vedono sparano.' : k ? 'Gli uomini che ci stanno dietro si ricordano di te: non ti faranno pagare, spareranno.' : 'Davanti, uomini armati: di qui non si passa senza pagare.'} Puoi tornare indietro, provare a forzare il blocco, oppure aggirarlo: dall'acqua, o in alto dove non arrivano.`;

// ---------- il blocco sulla statale ----------
// a: metri lungo la strada, b: metri di traverso. Le caselle piene (OSTACOLI) e il disegno combaciano; il varco, fra i copertoni, è per una persona
export const OSTACOLI = Array.from({ length: 57 }, (_, i) => -10.5 + i / 2).filter(b => b < 1.4 || b > 2.8); // dal ciglio della montagna fino all'acqua, con il filo spinato oltre l'asfalto
export const POSTI = [[-4, 2.5], [-3, -3], [3.5, 2], [4, -3.5], [-6, 5]]; // dove stanno gli uomini
const AUTO = [[-8.2, .1, '#3a2a24'], [-3.6, -.1, '#2b2a2c'], [-.9, .25, '#33302e'], [5.4, .08, '#40302a'], [9.1, -.12, '#2e2623']];
export const FUOCO = [-3.4, -.2];
export const nelBlocco = (B, a, b) => [B.x + Math.cos(B.ang) * a - Math.sin(B.ang) * b, B.y + Math.sin(B.ang) * a + Math.cos(B.ang) * b];
export function drawBlocco(c, B, r, now, seg, vivo) { // r: { s, ox, oy } della vista
  const s = r.s; c.save(); c.translate(B.x * s - r.ox, B.y * s - r.oy); c.rotate(B.ang);
  for (const [b, storto, col] of AUTO) { // auto bruciate, messe per il lungo di traverso alla strada
    c.save(); c.translate(0, b * s); c.rotate(Math.PI / 2 + storto); const l = 4.3 * s, h = 1.8 * s;
    c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.roundRect(-l / 2 + s * .15, -h / 2 + s * .2, l, h, s * .3); c.fill();
    c.fillStyle = col; c.beginPath(); c.roundRect(-l / 2, -h / 2, l, h, s * .3); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = '#151313'; c.beginPath(); c.roundRect(-l * .22, -h * .38, l * .46, h * .76, s * .15); c.fill();
    c.fillStyle = 'rgba(150,84,44,.45)'; for (const [x, y, q] of [[-.38, -.2, .3], [.36, .15, .35], [.1, -.4, .2]]) { c.beginPath(); c.ellipse(x * l, y * h, q * s, q * s * .6, 1, 0, 6.283); c.fill(); }
    c.restore(); }
  for (const b of [-10.5, -5.9, 1, 3, 7.2, 11.3]) for (const a of [-.45, .45]) { // copertoni impilati ai lati
    c.fillStyle = '#17171a'; c.beginPath(); c.arc(a * s, b * s, s * .42, 0, 6.283); c.fill(); c.fillStyle = '#35353a'; c.beginPath(); c.arc(a * s, b * s, s * .2, 0, 6.283); c.fill(); }
  c.strokeStyle = '#6d6a63'; c.lineWidth = Math.max(1, s * .05); c.beginPath(); for (let i = 0; i < 24; i++) { const y = (11.9 + i * .24) * s; c.moveTo(s * .34, y); c.arc(0, y, s * .34, 0, 6.283); } c.stroke(); // il rotolo di filo spinato fino all'acqua
  c.fillStyle = '#4a3a28'; for (const b of [12, 14.6, 17.4]) c.fillRect(-s * .1, b * s - s * .1, s * .2, s * .2);
  { const x = FUOCO[0] * s, y = FUOCO[1] * s, f = .85 + .15 * Math.sin(now / 90); // il bidone col fuoco
    c.fillStyle = '#5a3a28'; c.beginPath(); c.arc(x, y, s * .34, 0, 6.283); c.fill(); c.fillStyle = vivo ? '#e8701c' : '#1c1a19'; c.beginPath(); c.arc(x, y, s * .26 * (vivo ? f : 1), 0, 6.283); c.fill(); }
  c.save(); c.translate(-1.5 * s, -1.2 * s); c.rotate(-B.ang); c.fillStyle = '#cfc8b6'; c.fillRect(-s * 1.1, -s * .7, s * 2.2, s * 1.4); drawSegno(c, seg.segno, seg.col, s * .5); c.restore(); // il lenzuolo col segno
  c.restore();
}
