// La pendenza sotto i piedi: quanto rallenta chi cammina, chi sta in sella e chi segue una strada.
// Pendenze in m/m (1 = 100% = 45 gradi); le velocità sono orizzontali, in rapporto al passo in piano.
const PIANO_KMH = 7;                 // il passo in piano (PACE_KMH in game.js)
const SU_KMH = .5;                   // sul ripido vero si sale a dislivello: 500 metri l'ora
// Sullo schermo: sotto il 40% del passo si rallenta un po' meno del vero e per il resto corre l'orologio, così la salita
// più ripida non è un'attesa infinita; ma chi va più piano davvero va più piano anche a vederlo (mai un minimo uguale per tutti)
export const vista = k => k >= .4 ? k : Math.max(.09, .4 * (k / .4) ** .7);
export const TROTTO_MAX = .25, GALOPPO_MAX = .2, CAVALLO_MAX = .45; // oltre CAVALLO_MAX il cavallo, col peso in sella, va più piano di te a piedi
const STRADA = .12, STERRATO = .2;   // strade e sterrati salgono a tornanti: più di così non pendono, anche se il versante è una parete

// in salita la funzione di Tobler finché ha senso, poi il dislivello che si fa in un'ora; in discesa si rallenta molto meno
export const marcia = S => S > 0 ? Math.max(Math.exp(-3.5 * S), SU_KMH / PIANO_KMH / Math.max(.3, S)) : Math.min(1.08, Math.exp(-1.6 * (Math.abs(S + .05) - .05)));
// di traverso su un versante ripido non si sale, ma ogni passo va cercato lo stesso
export const traverso = m => Math.max(.25, Math.min(1, 1 - (m - .3) * .9));
export const passoK = (S, m) => Math.min(marcia(S), traverso(m));
// quello che si sente davvero sotto i piedi: g = gradiente del versante, dir = dove vai, via = 'strada', 'sterrato' o null
export function pendio(g, dir, via) {
  const max = via === 'strada' ? STRADA : via === 'sterrato' ? STERRATO : Infinity, S = g[0] * Math.cos(dir) + g[1] * Math.sin(dir), m = Math.hypot(g[0], g[1]);
  return { S: Math.max(-max, Math.min(max, S)), m: Math.min(max, m), versante: m };
}
// il cavallo: quale andatura regge, e quanto va piano dove è troppo ripido per lui
export const reggeTrotto = p => Math.abs(p.S) <= TROTTO_MAX && p.m <= CAVALLO_MAX;
export const reggeGaloppo = p => Math.abs(p.S) <= GALOPPO_MAX && p.m <= CAVALLO_MAX;
export const cavalloK = p => passoK(p.S, p.m) * (p.m > CAVALLO_MAX ? .8 : 1);
const pct = S => Math.round(Math.abs(S) * 20) * 5;
export const gradi = m => Math.round(Math.atan(m) * 180 / Math.PI);
export const verso = S => Math.abs(S) < .075 ? 'quasi in piano' : `${S > 0 ? 'salita' : 'discesa'} ${pct(S)}%`;
