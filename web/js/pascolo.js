// I cavalli al pascolo: sciolti, restano nei paraggi finché non li richiami. Un ciuffo alla volta brucano a testa bassa, ogni
// tanto la alzano e si guardano intorno; quando hanno sete vanno fino all'acqua, bevono e tornano indietro.
// Qui i movimenti che si vedono. Fame e sete, anche quando sei lontano, le conta petsTick (game.js), da dove sta il pascolo;
// mentre li guardi, invece, si saziano a vista (mangia).
export const PASCOLO_R = 14, ACQUA_R = 50; // metri: quanto si allontanano brucando, e fin dove vanno a bere
const PASSO = 1, SETE = 95; // m/s mentre brucano; sotto questa percentuale d'acqua vanno a bere
const rnd = (a, b) => a + Math.random() * (b - a);

// anelli attorno a (x, y), dal più vicino: il primo punto che va bene
export function cercaIntorno(x, y, R, ok, passo = 1) {
  for (let r = 0; r <= R; r += passo) { const n = Math.max(1, Math.ceil(r * 6.283 / passo)); for (let i = 0; i < n; i++) { const a = i / n * 6.283, p = [x + Math.cos(a) * r, y + Math.sin(a) * r]; if (ok(...p)) return p; } }
  return null;
}

// pasc: { x, y, acqua: [x, y] o null }. K: { mangia(secondi), sete: quanta acqua ha, bevuto(), piove, erba(x, y), dritto(x0, y0, x1, y1), strada(x0, y0, x1, y1) }
export function pascoloStep(n, pasc, dt, K) {
  const b = n.pas ||= { fa: 'bruca', t: rnd(1, 4) }, giu = !b.via && b.fa !== 'guarda';
  if (!K.piove) K.mangia(dt); // passo passo, non a bocconi: così due cavalli insieme si saziano uguale
  n.moving = false; n.giu = Math.max(0, Math.min(1, (n.giu || 0) + (giu ? dt : -dt) * 2.2)); n.beve = giu && b.fa === 'beve';
  if (b.via) { // cammina: punto per punto, su una strada già scelta libera
    if (n.giu > .3) return; // prima alza la testa
    const v = b.via.length > 3 ? PASSO * 1.6 : PASSO; let left = v * dt;
    while (left > 0 && b.via.length) { const [x, y] = b.via[0], dx = x - n.x, dy = y - n.y, d = Math.hypot(dx, dy);
      if (d > .01) { const w = Math.atan2(dy, dx); n.dir += Math.atan2(Math.sin(w - n.dir), Math.cos(w - n.dir)) * Math.min(1, dt * 6); }
      if (d <= left) { [n.x, n.y] = b.via.shift(); left -= d; } else { n.x += dx / d * left; n.y += dy / d * left; left = 0; } }
    n.moving = true; n.speedNow = v;
    if (!b.via.length) { b.via = null; b.fa = b.poi; b.t = b.fa === 'beve' ? rnd(6, 9) : rnd(4, 10); if (b.fa === 'beve' && b.muso != null) n.dir = b.muso; }
    return;
  }
  if ((b.t -= dt) > 0) return;
  if (b.fa === 'beve') K.bevuto();
  const vai = (via, poi) => { if (!via?.length) return false; b.via = via; b.poi = poi; return true; };
  const A = pasc.acqua;
  if (A && K.sete < SETE && !((b.no = (b.no || 0) - 1) > 0)) { b.muso = A[2]; if (Math.hypot(A[0] - n.x, A[1] - n.y) < .6) { b.fa = 'beve'; b.t = rnd(6, 9); n.dir = A[2]; return; } if (vai(K.strada(n.x, n.y, A[0], A[1]), 'beve')) return; b.no = 10; } // strada chiusa: riprova più tardi
  if (Math.hypot(n.x - pasc.x, n.y - pasc.y) > PASCOLO_R + 2 && vai(K.strada(n.x, n.y, pasc.x, pasc.y), 'bruca')) return; // ha bevuto, o l'hanno spostato: torna al suo posto
  if (K.piove || b.fa !== 'guarda' && Math.random() < .3) { b.fa = 'guarda'; b.t = rnd(2, 5); return; }
  for (let i = 0; i < 8; i++) { // il ciuffo dopo: di solito poco più avanti
    const a = n.dir + rnd(-1.6, 1.6) * (1 + i / 4), d = rnd(1.2, 4.5), x = n.x + Math.cos(a) * d, y = n.y + Math.sin(a) * d;
    if (Math.hypot(x - pasc.x, y - pasc.y) < PASCOLO_R && K.erba(x, y) && K.dritto(n.x, n.y, x, y)) return void vai([[x, y]], 'bruca');
  }
  b.fa = K.erba(n.x, n.y) ? 'bruca' : 'guarda'; b.t = rnd(3, 6);
}
