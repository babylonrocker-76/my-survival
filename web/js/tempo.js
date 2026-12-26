// Il ritmo del gioco: quanto corre l'orologio e quanto costano le azioni.
// Di giorno la luce dura quanto dura davvero a dicembre (poco più di nove ore): per goderselo si allunga il gioco, non il giorno.
// Chi vuole far passare le ore aspetta, dorme, suona o pesca: da solo l'orologio non corre mai.
export const RITMO = .5; // le azioni (rovistare, mangiare, costruire, riparare) costano la metà del tempo scritto accanto a ognuna nel codice
export const durata = n => n > 0 ? Math.max(1, Math.round(n * RITMO)) : 0; // minuti veri di un'azione, quelli da scrivere sullo schermo
let resto = 0;
// quanti minuti interi far passare: i gesti da uno o due minuti si sommano, così dieci gesti da mezzo minuto ne fanno cinque
export function minuti(n) {
  if (n > 2) return durata(n);
  resto += Math.max(0, n) * RITMO; const m = Math.floor(resto + 1e-9); resto -= m; return m;
}
