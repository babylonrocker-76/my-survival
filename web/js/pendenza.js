// La pendenza sotto i piedi: quanto rallenta chi cammina, chi sta in sella e chi segue una strada.
// Pendenze in m/m (1 = 100% = 45 gradi); le velocità sono in rapporto a quelle in piano.
// Conta prima di tutto che si giochi bene: sul ripido si sente la fatica, ma non si striscia mai.
const SU_MIN = .35;                  // anche sulla salita più dura si tiene un terzo abbondante del passo
const STRADA = .12, STERRATO = .2;   // strade e sterrati salgono a tornanti: più di così non pendono, anche se il versante è una parete

// lungo la direzione di marcia: in salita si rallenta parecchio, in discesa dolce si guadagna, in discesa ripida si frena un po'
export const marcia = S => S > 0 ? Math.max(SU_MIN, Math.exp(-2 * S)) : S > -.1 ? 1 - .8 * S : 1.08 * Math.exp(-.6 * (-S - .1));
// di traverso su un versante ripido non si sale, ma ogni passo va cercato lo stesso
export const traverso = m => Math.max(.5, Math.min(1.08, 1.08 - Math.max(0, m - .3) * .55));
export const passoK = (S, m) => Math.min(marcia(S), traverso(m));
// quello che si sente davvero sotto i piedi: g = gradiente del versante, dir = dove vai, via = 'strada', 'sterrato' o null
export function pendio(g, dir, via) {
  const max = via === 'strada' ? STRADA : via === 'sterrato' ? STERRATO : Infinity, S = g[0] * Math.cos(dir) + g[1] * Math.sin(dir), m = Math.hypot(g[0], g[1]);
  return { S: Math.max(-max, Math.min(max, S)), m: Math.min(max, m), versante: m };
}
// il cavallo trotta dappertutto; al galoppo no, dove è troppo ripido: lì chiedergli di correre vuol dire trotto
export const reggeGaloppo = p => p.S <= .25 && p.m <= .45;
const pct = S => Math.round(Math.abs(S) * 20) * 5;
export const gradi = m => Math.round(Math.atan(m) * 180 / Math.PI);
export const verso = S => Math.abs(S) < .075 ? 'quasi in piano' : `${S > 0 ? 'salita' : 'discesa'} ${pct(S)}%`;
