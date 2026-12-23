// Barricate alle porte: quanto tengono assi e lamiere, quanto costano, come picchiano gli assalitori e come si disegnano.
// La logica (chi arriva, quando cede) sta in game.js: qui i numeri e il disegno.
export const BARR = {
  a: { id: 'asse', n: 'assi di legno', hp: 200, in: { asse: 3, chiodi: 6 }, mins: 15, fix: 80, d: 'Tre assi di traverso, inchiodate agli stipiti. Fermano gli sbandati e quasi sempre i predoni; una banda di razziatori prima o poi le sfonda.' },
  l: { id: 'lamiera', n: 'lamiere', hp: 450, in: { lamiera: 2, chiodi: 8 }, mins: 25, fix: 180, d: 'Due fogli di lamiera ondulata su tutta la porta: più del doppio delle assi, ma i colpi rimbombano.' },
};
// gli assalitori, per livello di organizzazione (1 sbandati, 2 predoni, 3 razziatori)
export const RAID = {
  1: { dmg: 3, patience: 22, rate: .012 },
  2: { dmg: 3.2, patience: 28, rate: .022 },
  3: { dmg: 3.4, patience: 34, rate: .032 },
};
export const HIT_EVERY = 1.5; // secondi fra un colpo e l'altro, a testa; alla porta ci stanno in tre
export const barrMax = (r, skill = 0) => Math.round(((r.a ? BARR.a.hp : 0) + (r.l ? BARR.l.hp : 0)) * (1 + .06 * skill));

// vista dall'alto, nel sistema del muro: x lungo il muro, y attraverso, centrata sulla porta. w: larghezza in caselle
export function drawBarricata(c, w, s, r, now) {
  const W = w * s, k = Math.max(0, Math.min(1, r.hp / r.max)), hit = Math.max(0, 1 - (now - (r.hitT || -1e9)) / 260);
  c.save(); if (hit) c.translate(Math.sin(now / 14) * s * .05 * hit, -s * .07 * hit);
  const nail = (x, y) => { c.fillStyle = '#2a2622'; c.beginPath(); c.arc(x, y, Math.max(1, s * .035), 0, 6.283); c.fill(); };
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-W / 2 - s * .1, -s * .36, W + s * .26, s * .84);
  if (r.l) { // lamiera ondulata: nervature verticali, macchie di ruggine, ammaccature quando cede
    const x0 = -W / 2 - s * .12, ww = W + s * .24, n = Math.max(6, Math.round(ww / (s * .13)));
    for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#7d868b' : '#a9b2b6'; c.fillRect(x0 + i * ww / n, -s * .4, ww / n + .5, s * .8); }
    c.fillStyle = 'rgba(140,74,34,.5)'; c.fillRect(x0 + ww * .1, s * .2, ww * .22, s * .2); c.fillRect(x0 + ww * .66, -s * .4, ww * .16, s * .16);
    c.strokeStyle = '#4c5357'; c.lineWidth = Math.max(1, s * .04); c.strokeRect(x0, -s * .4, ww, s * .8);
    c.beginPath(); c.moveTo(x0 + ww * .52, -s * .4); c.lineTo(x0 + ww * .52, s * .4); c.stroke();
    if (k < .66) { c.fillStyle = 'rgba(20,22,24,.55)'; c.beginPath(); c.ellipse(x0 + ww * .4, -s * .05, s * .15, s * .1, .4, 0, 6.283); c.fill(); }
    if (k < .33) { c.fillStyle = '#15171a'; c.beginPath(); c.moveTo(x0 + ww * .62, -s * .4); c.lineTo(x0 + ww * .84, -s * .4); c.lineTo(x0 + ww * .7, s * .12); c.fill(); }
    for (const y of [-s * .32, s * .32]) for (const x of [x0 + s * .07, x0 + ww * .5, x0 + ww - s * .07]) nail(x, y);
  }
  if (r.a) { // assi: ne resta in piedi una in meno a ogni terzo di resistenza persa
    const left = Math.max(1, Math.ceil(k * 3)), L = W + s * .34;
    [[-.24, -.05, '#a57c4c'], [.02, .06, '#8f683c'], [.28, -.03, '#b0875a']].forEach(([y, a, col], i) => {
      const broken = i >= left; c.save(); c.translate(0, y * s); c.rotate(a / w);
      c.fillStyle = col; if (!broken) c.fillRect(-L / 2, -s * .09, L, s * .18); else { c.fillRect(-L / 2, -s * .09, L * .3, s * .18); c.fillRect(L * .24, -s * .09, L * .26, s * .18); }
      c.fillStyle = 'rgba(50,30,14,.35)'; if (!broken) { c.fillRect(-L / 2, s * .055, L, s * .035); c.fillRect(-L * .3, -s * .02, L * .5, 1); }
      nail(-L / 2 + s * .08, 0); nail(L / 2 - s * .08, 0); c.restore(); });
  }
  c.restore();
}
