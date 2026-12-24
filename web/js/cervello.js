// Come ragionano sbandati, predoni, razziatori e delinquenti quando ti vedono: pesano le forze e scelgono cosa fare.
// Qui solo i numeri e la scelta, senza stato di gioco; chi si muove, parla e scappa sta in game.js e npc.js.

// carattere del gruppo: k moltiplica la paura (sopra 1 mollano prima)
export const INDOLE = { codardo: 1.45, prudente: 1.15, disperato: .85, spavaldo: .8 };
const CARATTERI = { // quanto è probabile ogni carattere, per livello (0: delinquenti nascosti nelle case)
  0: [['codardo', .2], ['prudente', .45], ['spavaldo', .35]],
  1: [['codardo', .45], ['disperato', .35], ['prudente', .2]],
  2: [['codardo', .15], ['prudente', .5], ['spavaldo', .35]],
  3: [['prudente', .45], ['spavaldo', .55]],
};
export function indoleDi(tier, R = Math.random) { let r = R(); const L = CARATTERI[tier || 0]; for (const [k, p] of L) if ((r -= p) < 0) return k; return L[L.length - 1][0]; }

const ANIMALE = { cane: 1.6, lupo: 2.6, orso: 5 };
// quanto fai paura. y: { hp, arma: 'fuoco' | 'tiro' | 'lama' | 'pugni', dmg, mira, pet: { type, lvl, forza } | null, armor }
// contano solo le cose che si vedono: un fucile scarico spaventa quanto uno carico
export function forzaTua(y) {
  return .3 + .5 * Math.max(0, y.hp) / 100 + ({ fuoco: 3.6, tiro: 2.4, lama: .6 + (y.dmg || 0) / 30 }[y.arma] || 0) + (y.mira ? .6 : 0)
    + (y.pet ? (ANIMALE[y.pet.type] || 1) * (1 + .5 * (y.pet.forza || 0)) + .15 * (y.pet.lvl || 0) : 0) + 2 * (y.armor || 0);
}
const BASE = { 0: 1.2, 1: .8, 2: 1.4, 3: 2 };
// quanto sono forti loro. L: [{ hp, max, tier, gun }]
export const forzaLoro = L => L.reduce((a, f) => a + BASE[f.tier || 0] * (.3 + .7 * Math.max(0, f.hp) / f.max) + (f.gun ? 2.2 : 0), 0);
// sopra 1 hanno più paura loro di te. persi: compagni caduti o fuggiti; spari: gli hai già sparato
export const paura = (tu, loro, { indole, persi = 0, spari = false } = {}) => tu / Math.max(.1, loro) * (INDOLE[indole] || 1) * (1 + .35 * persi) * (spari ? 1.15 : 1);

// cosa fanno. c: { s: paura, n: quanti, tier, indole, dist, angolo: niente via di fuga, arma, gun: qualcuno ha un'arma da fuoco, trattato }
export function scegli(c, R = Math.random) {
  if (c.s >= 1.6) {
    if (c.angolo) return c.arma === 'pugni' && c.s < 2.4 ? 'attacca' : 'resa';
    return c.dist < 3.5 && c.arma === 'fuoco' && R() < .4 ? 'resa' : 'fuga';
  }
  if (c.tier === 1 && c.indole === 'disperato' && c.s >= .5 && !c.trattato) return c.arma === 'pugni' && c.n === 1 ? 'scippo' : 'supplica';
  if (c.s >= 1.2) return c.angolo ? 'tratta' : 'arretra';
  if (!c.trattato && R() < (c.s >= .7 ? .7 : c.indole === 'prudente' ? .35 : .15)) return 'tratta';
  return c.gun ? 'spara' : c.n > 1 ? 'accerchia' : 'attacca';
}
// durante lo scontro: la probabilità, a ogni turno, che uno molli
export const cedimento = (s, hpK) => Math.max(0, Math.min(.85, (s - 1) * .35 + (s > .8 && hpK < .5 ? .15 : 0)));
// intimare la resa nel pannello di combattimento; ogni tentativo fallito vale meno
export const intimazione = (s, prove = 0) => Math.max(.03, Math.min(.9, (s - .5) * .55)) * .6 ** prove;
// gridare da dietro la porta: loro non ti vedono, sentono solo la voce, il cane e il fucile che si carica
export const gridoPorta = (tier, cane, fuoco) => ({ 1: .5, 2: .3, 3: .12 }[tier] || .3) + (cane ? .15 : 0) + (fuoco ? .15 : 0);
