// Il collasso della società dopo l'attacco: al settimo giorno carabinieri e polizia abbandonano le loro funzioni, i pochi
// militari superstiti tengono qualche presidio di soccorso, e fra il giorno 7 e il 15 le bande si prendono dei territori.
// Qui ci sono i numeri, i testi e i disegni, senza stato di gioco: la logica sta in game.js (cerca «IL COLLASSO»).
import { hash, elevAt, landAt, toKm } from './world.js';
import { drawCamion } from './centro.js';
import { VUOTO } from './fauna.js';

export const CROLLO = 7, BANDE_FINE = 15; // giorni dall'attacco
export const T_CROLLO = CROLLO * 1440 + 6 * 60; // all'alba del settimo giorno, al cambio turno

// ---------- le bande ----------
// Il territorio è diviso in celle da 6 km: in circa due su tre, a bassa quota, fra il giorno 7 e il 13 nasce una banda.
// Il suo territorio cresce fino al giorno 15, da mezzo chilometro a un paio di chilometri di raggio.
const CELLA = 6, QUOTA = 700, PASSO = Math.PI / 18;
const NOMI = ['I Corvi', 'Quelli della Cava', 'I Cani Sciolti', 'La Compagnia', 'Quelli del Casello', 'I Lupi Grigi', 'La banda del Monco', 'Quelli del Macello',
  'I Senzanome', 'La Fratellanza', 'Quelli del Deposito', 'I Falchi', 'La banda dello Sfregiato', 'Quelli della Segheria', 'I Randagi', 'La Brigata del Ponte',
  'Quelli della Statale', 'I Vedovi', 'La banda del Sordo', 'I Figli di Nessuno', 'Quelli della Ferrovia', 'I Barbari', 'La Consorteria', 'Quelli del Cementificio',
  'Gli Ultimi', 'La banda della Rossa', 'I Mastini', 'Quelli del Consorzio', 'La Colonna', 'I Fuochisti', 'Quelli della Tangenziale', 'I Sette'];
const COLORI = ['#c8402f', '#d98a1f', '#8a4fb0', '#2f8f8a', '#c9b52c', '#b8427a'];
const mod = (a, n) => ((a % n) + n) % n;
const cache = new Map();
function banda(ci, cj, seme) {
  const id = ci + ',' + cj, k = id + ',' + seme; if (cache.has(k)) return cache.get(k);
  const h = i => hash(ci * 31 + i, cj * 17 - i, seme % 9973), casa = ci === 0 && cj === -1; // vicino a casa ce n'è sempre una, verso nord-est
  let b = null, x = (ci + .2 + .6 * h(1)) * CELLA, y = (cj + .2 + .6 * h(2)) * CELLA;
  { const d = Math.hypot(x, y); if (d < 2.4) { x *= 2.4 / (d || 1); y *= 2.4 / (d || 1); } } // mai proprio sopra casa tua
  if ((casa || h(3) < .66) && elevAt(x, y) < QUOTA && ![0, 80].includes(landAt(x, y)))
    b = { id, x, y, nato: casa ? CROLLO + 1 : CROLLO + Math.floor(h(4) * 7), max: 1.3 + 1.2 * h(5), forza: 8 + Math.floor(h(6) * 7), a: h(7) * 6.283, segno: mod(ci + 2 * cj + seme, 6),
      n: NOMI[mod(ci * 6 + cj + seme, NOMI.length)], col: COLORI[mod(ci + 2 * cj + seme, COLORI.length)], modo: h(8) < .5 ? 'pedaggio' : 'razzia' };
  cache.set(k, b); return b;
}
// la banda più forte: non dipende dalla partita. Tiene la statale nel punto in cui passa stretta fra la montagna e il lago (blocco), e non si sfalda
const [NX, NY] = toKm(9.3386, 45.9023), [BX, BY] = toKm(9.35856, 45.88905);
export const NORD = { id: 'nord', x: NX, y: NY, nato: CROLLO + 1, max: 2.3, forza: Infinity, a: 0, segno: 6, n: 'Quelli del Lago', col: '#4f8fd6', modo: 'blocco', liv: 5, blocco: { x: BX, y: BY, ang: 1.247 } }; // ang: la strada, in quel punto
export const bandaDaId = (id, seme) => id === NORD.id ? NORD : banda(...id.split(',').map(Number), seme);
// il raggio (km) al giorno g (con la virgola), in una direzione: i confini non sono un cerchio perfetto
export const raggio = (b, g, ang = 0) => b === NORD ? b.max * (1 + .05 * Math.sin(3 * ang)) : b.max * Math.min(1, .4 + .6 * Math.max(0, g - b.nato) / Math.max(1, BANDE_FINE - b.nato)) * (1 + .14 * Math.sin(3 * ang + b.a) + .08 * Math.sin(5 * ang + b.a * 2));
// le bande già nate con il centro entro r km da (x, y)
export function bandeVicine(x, y, r, g, seme) {
  const out = []; if (g < CROLLO) return out;
  for (let cj = Math.floor((y - r) / CELLA); cj <= Math.floor((y + r) / CELLA); cj++) for (let ci = Math.floor((x - r) / CELLA); ci <= Math.floor((x + r) / CELLA); ci++) {
    const b = banda(ci, cj, seme); if (b && g >= b.nato && Math.hypot(b.x - x, b.y - y) <= r) out.push(b); }
  if (g >= NORD.nato && Math.hypot(NORD.x - x, NORD.y - y) <= r) out.push(NORD);
  return out;
}
// chi comanda in (x, y): dove due territori si toccano, la banda più vicina al suo centro
export function bandaIn(x, y, g, seme, sciolta = () => false) {
  let best = null, bk = 1;
  for (const b of bandeVicine(x, y, 4, g, seme)) { if (sciolta(b.id, b)) continue; const k = Math.hypot(x - b.x, y - b.y) / raggio(b, g, Math.atan2(y - b.y, x - b.x)); if (k < 1 && b === NORD) return b; if (k < bk) { bk = k; best = b; } }
  return best;
}
export const MODI = {
  pedaggio: 'Chi passa di qui paga: un terzo del cibo e dell\'acqua, e per tre giorni ti lasciano in pace.',
  razzia: 'Non trattano volentieri: prendono tutto quello che trovano, casa per casa.',
  blocco: 'Hanno chiuso la statale con le auto bruciate, e decidono loro chi passa: vogliono metà del cibo e dell\'acqua, ogni giorno.',
};
export const paga = b => b?.modo === 'pedaggio' || b?.modo === 'blocco'; // con loro si può pagare per passare
export const pedQuota = b => b?.modo === 'blocco' ? 2 : 3, pedGiorni = b => b?.modo === 'blocco' ? 1 : 3; // una parte su quante, e per quanti giorni

// il segno della banda dipinto con la vernice: in (0, 0), r è il raggio
export function drawSegno(c, k, col, r) {
  c.strokeStyle = c.fillStyle = col; c.lineWidth = r * .24; c.lineCap = c.lineJoin = 'round'; c.beginPath();
  if (k === 0) { c.moveTo(-r, -r * .5); c.lineTo(0, r * .35); c.lineTo(r, -r * .5); c.moveTo(0, r * .35); c.lineTo(0, r); }
  else if (k === 1) { c.arc(0, 0, r * .85, 0, 6.283); c.moveTo(-r * .6, r * .6); c.lineTo(r * .6, -r * .6); }
  else if (k === 2) { c.moveTo(-r * .8, -r * .8); c.lineTo(r * .8, r * .8); c.moveTo(r * .8, -r * .8); c.lineTo(-r * .8, r * .8); }
  else if (k === 3) { c.moveTo(0, -r * .9); c.lineTo(r * .9, r * .7); c.lineTo(-r * .9, r * .7); c.closePath(); }
  else if (k === 4) { for (const x of [-.65, 0, .65]) { c.moveTo(r * x, -r * .85); c.lineTo(r * (x - .12), r * .85); } }
  else if (k === 6) { for (const y of [-.6, 0, .6]) { c.moveTo(-r, r * y); c.quadraticCurveTo(-r * .5, r * (y - .5), 0, r * y); c.quadraticCurveTo(r * .5, r * (y + .5), r, r * y); } }
  else if (k === 7) { for (let i = 0; i <= 10; i++) { const a = i * .6283 - 1.5708, q = r * (i & 1 ? .42 : 1); i ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); } // la stella dei lealisti
  else if (k === 8) { c.moveTo(-r * .8, r * .85); c.lineTo(-r * .8, -r * .1); c.lineTo(0, -r * .85); c.lineTo(r * .8, -r * .1); c.lineTo(r * .8, r * .85); c.closePath(); c.moveTo(0, r * .85); c.lineTo(0, r * .15); } // il portone dei reazionari
  else { c.moveTo(-r * .9, r * .6); c.lineTo(-r * .9, -r * .6); c.lineTo(-r * .4, 0); c.lineTo(0, -r * .8); c.lineTo(r * .4, 0); c.lineTo(r * .9, -r * .6); c.lineTo(r * .9, r * .6); c.closePath(); }
  c.stroke();
}
// i territori che conosci, su una mappa. X, Y: da km a pixel. sc: pixel per km
export function drawTerritori(c, L, g, X, Y, sc) {
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  for (const b of L) {
    c.beginPath(); for (let a = 0; a < 6.283; a += PASSO) { let r = raggio(b, g, a); while (r > .3 && elevAt(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r) >= VUOTO) r -= .15; c.lineTo(X(b.x + Math.cos(a) * r), Y(b.y + Math.sin(a) * r)); } c.closePath();
    c.globalAlpha = .26; c.fillStyle = b.col; c.fill(); c.globalAlpha = 1; c.strokeStyle = b.col; c.lineWidth = 2; c.setLineDash([7, 4]); c.stroke(); c.setLineDash([]);
    const x = X(b.x), y = Y(b.y), q = Math.max(5, Math.min(13, sc * .3));
    c.save(); c.translate(x, y); drawSegno(c, b.segno, 'rgba(15,12,10,.75)', q * 1.12); drawSegno(c, b.segno, b.col, q); c.restore();
    if (sc < 9) continue;
    c.font = '700 13px "IBM Plex Sans", sans-serif'; c.lineWidth = 3.5; c.strokeStyle = 'rgba(15,12,10,.85)'; c.strokeText(b.n, x, y + q + 12); c.fillStyle = '#ffe3d6'; c.fillText(b.n, x, y + q + 12);
  }
  c.restore();
}

// ---------- i presidi dei militari ----------
export const PRESIDIO = { scorte: 4, ogni: 24 * 60 }; // razioni per te in tutto, e ogni quanto te ne danno una (minuti)
export const PRESIDIO_LOOT = [['razione', .8, 1, 2], ['acqua', .5, 1, 2], ['bende', .6, 1, 3], ['coperta', .5, 1, 1], ['mun556', .4, 5, 15], ['kit_medico', .25, 1, 1], ['elmetto_bal', .12, 1, 1]];
export const AUTO_LOOT = [['mun9', .6, 5, 15], ['torcia', .4, 1, 1], ['batteria', .5, 2, 4], ['walkie', .35, 1, 1], ['acqua', .45, 1, 2], ['coperta', .4, 1, 1], ['kit_medico', .25, 1, 1], ['mappa_carta', .3, 1, 1], ['giubbotto', .18, 1, 1], ['elmetto', .15, 1, 1], ['pistola', .12, 1, 1]];
// il camion di traverso, i sacchi di sabbia, le casse dei viveri e un bidone con il fuoco. vivo: ci sono ancora i soldati
export function drawPresidio(c, cp, ox, oy, s, now, vivo) {
  c.save(); c.translate(cp.x * s - ox, cp.y * s - oy); c.rotate(cp.ang);
  const lato = cp.wd / 2;
  for (const dx of [-7.5, 6.5]) for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { // due file di sacchi, sfalsate
    if (!vivo && hash(i, j, dx * 10 + 90) < .3) continue;
    const x = (dx + j * .5) * s, y = (-lato + .3 + i * .72 + j * .3) * s;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + s * .07, y + s * .09, s * .27, s * .4, 0, 0, 6.283); c.fill();
    c.fillStyle = (i + j) % 2 ? '#a3946e' : '#8f8160'; c.beginPath(); c.ellipse(x, y, s * .26, s * .38, 0, 0, 6.283); c.fill(); c.strokeStyle = 'rgba(40,30,18,.5)'; c.lineWidth = 1; c.stroke(); }
  c.save(); c.translate(-s * .6, -s * .4); c.rotate(.18); drawCamion(c, 7 * s, 2.5 * s, s); c.restore();
  for (const [x, y, k] of vivo ? [[4, 1.6, 0], [4.9, 1.7, 1], [4.4, .75, 0]] : [[4.2, 1.5, 0]]) { // casse di viveri, con la croce rossa su una
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect((x + .08) * s, (y + .1) * s, s * .8, s * .75); c.fillStyle = k ? '#d9d5c4' : '#59613d'; c.fillRect(x * s, y * s, s * .8, s * .75); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1; c.strokeRect(x * s, y * s, s * .8, s * .75);
    if (k) { c.fillStyle = '#b3261e'; c.fillRect((x + .33) * s, (y + .15) * s, s * .14, s * .45); c.fillRect((x + .175) * s, (y + .305) * s, s * .45, s * .14); } }
  { const x = -4.6 * s, y = 1.9 * s, f = .85 + .15 * Math.sin(now / 90) + .08 * Math.sin(now / 37); // il bidone
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(x + s * .08, y + s * .1, s * .36, 0, 6.283); c.fill(); c.fillStyle = '#5a3a28'; c.beginPath(); c.arc(x, y, s * .34, 0, 6.283); c.fill(); c.fillStyle = vivo ? '#e8701c' : '#1c1a19'; c.beginPath(); c.arc(x, y, s * .26 * (vivo ? f : 1), 0, 6.283); c.fill();
    if (vivo) { c.fillStyle = '#ffd36a'; c.beginPath(); c.arc(x, y, s * .13 * f, 0, 6.283); c.fill(); } }
  c.restore();
}
export const bidone = cp => { const a = -4.6, b = 1.9; return [cp.x + Math.cos(cp.ang) * a - Math.sin(cp.ang) * b, cp.y + Math.sin(cp.ang) * a + Math.cos(cp.ang) * b]; };

// ---------- i testi ----------
// un pensiero ogni mattina, nei giorni in cui tutto cambia
export const CRONACA = {
  5: 'Stanotte i lampeggianti erano meno del solito. A un incrocio dicono che gli agenti hanno lasciato i coni e se ne sono andati a casa, a cercare i loro.',
  6: 'Nessuno dà più ordini. I carabinieri rimasti non mangiano da ieri, come tutti. Quanto possono resistere ancora?',
  8: 'Senza più agenti per strada, la gente esce. Anche quella che fino a ieri si nascondeva. Su un muro, un segno di vernice che ieri non c\'era.',
  9: 'Ai presidi dei militari la coda comincia prima dell\'alba. Le razioni finiscono prima della coda.',
  10: 'I segni di vernice sono sempre di più. Non sono più ragazzi disperati con un bastone: hanno dei capi, dei turni, dei confini.',
  11: 'Stanotte due gruppi di uomini in divisa si sono sparati addosso, dall\'altra parte dei campi. Gli stessi fucili, da tutte e due le parti.',
  12: 'Un presidio in meno: al suo posto un camion vuoto e casse sfondate. I soldati rimasti sono pochi e non dormono da giorni.',
  13: 'Quello che ieri era un paese, oggi è di qualcuno. Prima di attraversare una strada conviene guardare di chi è.',
  15: 'Sono passati quindici giorni. C\'è chi dice che uno Stato esiste ancora, e chi ne ha messo in piedi uno suo. In pianura ogni zona ha un padrone. In montagna, forse, ancora no.',
};
export const crolloTesto = subito => `<p>${subito ? 'All\'alba del settimo giorno i lampeggianti blu si spengono, uno dopo l\'altro.' : 'È successo all\'alba del settimo giorno, e ormai lo vedi dappertutto: i lampeggianti blu si sono spenti, uno dopo l\'altro.'} Niente cambio turno, niente ordini. I carabinieri e i poliziotti rimasti si tolgono la giubba e se ne vanno: chi a cercare la famiglia, chi a cercare da mangiare, qualcuno con la pistola ancora alla cintura.</p>
  <p>Il coprifuoco non c'è più, perché non c'è più nessuno a farlo rispettare. Non c'è più nemmeno nessuno da chiamare.</p>
  <p>Restano i militari superstiti, pochissimi, e nemmeno loro vanno più tutti dalla stessa parte. Quelli rimasti ai loro compiti tengono qualche presidio agli incroci, con un camion e quattro casse di viveri, davanti a file di gente che non finiscono mai. Nessuno sa per quanto.</p>
  <p class="need">Nessuno ti arresta più, e le auto dei posti di blocco sono lì, abbandonate: valgono una perquisizione. Ai presidi militari puoi chiedere aiuto. Ma la strada adesso è di chi se la prende: nei prossimi giorni le bande si spartiranno il territorio, segnandolo con la vernice.</p>`;
